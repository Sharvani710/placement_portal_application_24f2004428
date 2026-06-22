from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from models.models import db, cache, User, Company, Student, PlacementDrive, Application, Placement, ApplicationStatusHistory
from functools import wraps
from datetime import datetime

company_bp = Blueprint('company', __name__)

def company_required():
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            claims = get_jwt()
            if claims.get('role') != 'company':
                return jsonify({"error": "Forbidden", "message": "Company recruiter access required"}), 403
            
            user_id = get_jwt_identity()
            company = Company.query.filter_by(user_id=int(user_id)).first()
            if not company:
                return jsonify({"error": "Forbidden", "message": "Company profile not found"}), 403
            
            if company.approval_status != 'Approved':
                return jsonify({"error": "Forbidden", "message": "Company account is pending approval"}), 403
                
            if company.is_blacklisted:
                return jsonify({"error": "Forbidden", "message": "Company account is blacklisted"}), 403
                
            return fn(*args, **kwargs)
        return decorator
    return wrapper

@company_bp.route('/dashboard', methods=['GET'])
@jwt_required()
@company_required()
def get_dashboard():
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()
        
        cache_key = f'company_dash_{company.id}'
        cached_data = cache.get(cache_key)
        if cached_data:
            res = jsonify(cached_data)
            res.headers['X-Cache-Hit'] = 'True'
            return res, 200

        # Gather stats
        drives = PlacementDrive.query.filter_by(company_id=company.id).all()
        drive_list = []
        total_applicants = 0
        shortlisted_count = 0
        selected_count = 0

        for d in drives:
            applicants = Application.query.filter_by(drive_id=d.id).count()
            shortlisted = Application.query.filter_by(drive_id=d.id, status='Shortlisted').count()
            selected = Application.query.filter_by(drive_id=d.id, status='Selected').count()
            
            total_applicants += applicants
            shortlisted_count += shortlisted
            selected_count += selected

            drive_list.append({
                "id": d.id,
                "job_title": d.job_title,
                "status": d.status,
                "salary_lpa": d.salary_lpa,
                "application_deadline": d.application_deadline.isoformat() if d.application_deadline else None,
                "applicant_count": applicants
            })

        result = {
            "company_name": company.company_name,
            "approval_status": company.approval_status,
            "total_drives_posted": len(drives),
            "total_applicants": total_applicants,
            "shortlisted_candidates": shortlisted_count,
            "selected_candidates": selected_count,
            "drives": drive_list
        }

        cache.set(cache_key, result, timeout=120)
        
        res = jsonify(result)
        res.headers['X-Cache-Hit'] = 'False'
        return res, 200

    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()
        if not company:
            return jsonify({"error": "Not Found", "message": "Company profile not found"}), 404
            
        return jsonify({
            "id": company.id,
            "company_name": company.company_name,
            "industry": company.industry,
            "location": company.location,
            "website": company.website,
            "hr_contact": company.hr_contact,
            "hr_email": company.hr_email,
            "hr_phone": company.hr_phone,
            "description": company.description,
            "approval_status": company.approval_status,
            "is_blacklisted": company.is_blacklisted
        }), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/profile', methods=['PUT'])
@jwt_required()
@company_required()
def update_profile():
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()
        if not company:
            return jsonify({"error": "Not Found", "message": "Company profile not found"}), 404

        data = request.get_json() or {}
        company.company_name = data.get('company_name', company.company_name)
        company.industry = data.get('industry', company.industry)
        company.location = data.get('location', company.location)
        company.website = data.get('website', company.website)
        company.hr_contact = data.get('hr_contact', company.hr_contact)
        company.hr_email = data.get('hr_email', company.hr_email)
        company.hr_phone = data.get('hr_phone', company.hr_phone)
        company.description = data.get('description', company.description)

        db.session.commit()
        
        # Clear company dashboard cache
        cache.delete(f'company_dash_{company.id}')
        
        return jsonify({
            "message": "Profile updated successfully",
            "profile": {
                "id": company.id,
                "company_name": company.company_name,
                "industry": company.industry,
                "location": company.location,
                "website": company.website,
                "hr_contact": company.hr_contact,
                "hr_email": company.hr_email,
                "hr_phone": company.hr_phone,
                "description": company.description,
                "approval_status": company.approval_status
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives', methods=['POST'])
@jwt_required()
@company_required()
def create_drive():
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        data = request.get_json() or {}
        job_title = data.get('job_title')
        job_description = data.get('job_description')
        required_skills = data.get('required_skills')
        min_cgpa = data.get('min_cgpa', 0.0)
        eligible_branches = data.get('eligible_branches')
        eligible_years = data.get('eligible_years')
        salary_lpa = data.get('salary_lpa')
        application_deadline_str = data.get('application_deadline')
        interview_date_str = data.get('interview_date')

        if not all([job_title, job_description, required_skills, eligible_branches, eligible_years, salary_lpa, application_deadline_str]):
            return jsonify({"error": "Bad Request", "message": "Missing required fields"}), 400

        try:
            deadline = datetime.fromisoformat(application_deadline_str)
            interview = datetime.fromisoformat(interview_date_str) if interview_date_str else None
            cgpa_val = float(min_cgpa)
            salary_val = float(salary_lpa)
        except ValueError:
            return jsonify({"error": "Bad Request", "message": "Invalid date or numeric format"}), 400

        drive = PlacementDrive(
            company_id=company.id,
            job_title=job_title,
            job_description=job_description,
            required_skills=required_skills,
            min_cgpa=cgpa_val,
            eligible_branches=eligible_branches,
            eligible_years=eligible_years,
            salary_lpa=salary_val,
            application_deadline=deadline,
            interview_date=interview,
            status='Pending'  # needs admin approval
        )
        db.session.add(drive)
        db.session.commit()

        # Clear company dashboard cache
        cache.delete(f'company_dash_{company.id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({
            "message": "Placement drive created successfully",
            "drive_id": drive.id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives', methods=['GET'])
@jwt_required()
@company_required()
def get_drives():
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        drives = PlacementDrive.query.filter_by(company_id=company.id).all()
        result = []
        for d in drives:
            app_count = Application.query.filter_by(drive_id=d.id).count()
            result.append({
                "id": d.id,
                "job_title": d.job_title,
                "job_description": d.job_description,
                "required_skills": d.required_skills,
                "min_cgpa": d.min_cgpa,
                "eligible_branches": d.eligible_branches,
                "eligible_years": d.eligible_years,
                "salary_lpa": d.salary_lpa,
                "application_deadline": d.application_deadline.isoformat() if d.application_deadline else None,
                "interview_date": d.interview_date.isoformat() if d.interview_date else None,
                "status": d.status,
                "application_count": app_count
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives/<int:id>', methods=['GET'])
@jwt_required()
@company_required()
def get_drive_detail(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        drive = PlacementDrive.query.filter_by(id=id, company_id=company.id).first()
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found or access denied"}), 404

        return jsonify({
            "id": drive.id,
            "job_title": drive.job_title,
            "job_description": drive.job_description,
            "required_skills": drive.required_skills,
            "min_cgpa": drive.min_cgpa,
            "eligible_branches": drive.eligible_branches,
            "eligible_years": drive.eligible_years,
            "salary_lpa": drive.salary_lpa,
            "application_deadline": drive.application_deadline.isoformat() if drive.application_deadline else None,
            "interview_date": drive.interview_date.isoformat() if drive.interview_date else None,
            "status": drive.status
        }), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives/<int:id>', methods=['PUT'])
@jwt_required()
@company_required()
def update_drive(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        drive = PlacementDrive.query.filter_by(id=id, company_id=company.id).first()
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found or access denied"}), 404

        if drive.status == 'Closed':
            return jsonify({"error": "Bad Request", "message": "Cannot modify closed drives"}), 400

        data = request.get_json() or {}
        
        drive.job_title = data.get('job_title', drive.job_title)
        drive.job_description = data.get('job_description', drive.job_description)
        drive.required_skills = data.get('required_skills', drive.required_skills)
        drive.min_cgpa = float(data.get('min_cgpa', drive.min_cgpa))
        drive.eligible_branches = data.get('eligible_branches', drive.eligible_branches)
        drive.eligible_years = data.get('eligible_years', drive.eligible_years)
        drive.salary_lpa = float(data.get('salary_lpa', drive.salary_lpa))

        if 'application_deadline' in data:
            drive.application_deadline = datetime.fromisoformat(data['application_deadline'])
        if 'interview_date' in data:
            drive.interview_date = datetime.fromisoformat(data['interview_date']) if data['interview_date'] else None

        db.session.commit()
        
        cache.delete(f'company_dash_{company.id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({"message": "Drive updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives/<int:id>/close', methods=['POST'])
@jwt_required()
@company_required()
def close_drive(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        drive = PlacementDrive.query.filter_by(id=id, company_id=company.id).first()
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found or access denied"}), 404

        drive.status = 'Closed'
        db.session.commit()

        cache.delete(f'company_dash_{company.id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({"message": "Drive closed successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/drives/<int:id>/applications', methods=['GET'])
@jwt_required()
@company_required()
def get_drive_applications(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        drive = PlacementDrive.query.filter_by(id=id, company_id=company.id).first()
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found or access denied"}), 404

        status = request.args.get('status')
        query = Application.query.filter_by(drive_id=drive.id)
        if status:
            query = query.filter_by(status=status)

        apps = query.all()
        result = []
        for a in apps:
            result.append({
                "id": a.id,
                "status": a.status,
                "application_date": a.application_date.isoformat() if a.application_date else None,
                "interview_date": a.interview_date.isoformat() if a.interview_date else None,
                "feedback": a.feedback,
                "offer_letter_url": a.offer_letter_url,
                "student": {
                    "id": a.student.id,
                    "full_name": a.student.full_name,
                    "roll_number": a.student.roll_number,
                    "branch": a.student.branch,
                    "year": a.student.year,
                    "cgpa": a.student.cgpa,
                    "skills": a.student.skills,
                    "phone": a.student.phone,
                    "resume_url": a.student.resume_url
                }
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/applications/<int:id>/shortlist', methods=['POST'])
@jwt_required()
@company_required()
def shortlist_application(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        app = Application.query.get(id)
        if not app or app.drive.company_id != company.id:
            return jsonify({"error": "Not Found", "message": "Application not found"}), 404

        if app.status != 'Applied':
            return jsonify({"error": "Bad Request", "message": f"Cannot shortlist from status '{app.status}'. Expected 'Applied'."}), 400

        data = request.get_json() or {}
        interview_date_str = data.get('interview_date')

        old_status = app.status
        app.status = 'Shortlisted'
        if interview_date_str:
            app.interview_date = datetime.fromisoformat(interview_date_str)

        # Log status history
        history = ApplicationStatusHistory(
            application_id=app.id,
            old_status=old_status,
            new_status='Shortlisted',
            changed_by='company'
        )
        db.session.add(history)

        db.session.commit()
        cache.delete(f'company_dash_{company.id}')

        return jsonify({"message": "Application shortlisted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/applications/<int:id>/interview', methods=['POST'])
@jwt_required()
@company_required()
def schedule_interview(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        app = Application.query.get(id)
        if not app or app.drive.company_id != company.id:
            return jsonify({"error": "Not Found", "message": "Application not found"}), 404

        if app.status != 'Shortlisted':
            return jsonify({"error": "Bad Request", "message": f"Cannot schedule interview from status '{app.status}'. Expected 'Shortlisted'."}), 400

        data = request.get_json() or {}
        interview_date_str = data.get('interview_date')

        if not interview_date_str:
            return jsonify({"error": "Bad Request", "message": "Interview date is required"}), 400

        old_status = app.status
        app.status = 'Interview'
        app.interview_date = datetime.fromisoformat(interview_date_str)

        # Log status history
        history = ApplicationStatusHistory(
            application_id=app.id,
            old_status=old_status,
            new_status='Interview',
            changed_by='company'
        )
        db.session.add(history)

        db.session.commit()
        cache.delete(f'company_dash_{company.id}')

        return jsonify({"message": "Interview scheduled successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/applications/<int:id>/select', methods=['POST'])
@jwt_required()
@company_required()
def select_candidate(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        app = Application.query.get(id)
        if not app or app.drive.company_id != company.id:
            return jsonify({"error": "Not Found", "message": "Application not found"}), 404

        if app.status != 'Interview':
            return jsonify({"error": "Bad Request", "message": f"Cannot select candidate from status '{app.status}'. Expected 'Interview'."}), 400

        data = request.get_json() or {}
        offer_letter_url = data.get('offer_letter_url')

        old_status = app.status
        app.status = 'Selected'
        if offer_letter_url:
            app.offer_letter_url = offer_letter_url

        # Log status history
        history = ApplicationStatusHistory(
            application_id=app.id,
            old_status=old_status,
            new_status='Selected',
            changed_by='company'
        )
        db.session.add(history)

        # Auto-create placement record
        placement = Placement(
            student_id=app.student_id,
            company_id=company.id,
            drive_id=app.drive_id,
            job_title=app.drive.job_title,
            salary_lpa=app.drive.salary_lpa,
            status='Offered',
            joining_date=None
        )
        db.session.add(placement)
        db.session.commit()

        cache.delete(f'company_dash_{company.id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({"message": "Candidate selected and placement record generated"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@company_bp.route('/applications/<int:id>/reject', methods=['POST'])
@jwt_required()
@company_required()
def reject_application(id):
    try:
        user_id = get_jwt_identity()
        company = Company.query.filter_by(user_id=int(user_id)).first()

        app = Application.query.get(id)
        if not app or app.drive.company_id != company.id:
            return jsonify({"error": "Not Found", "message": "Application not found"}), 404

        if app.status not in ['Applied', 'Shortlisted', 'Interview']:
            return jsonify({"error": "Bad Request", "message": f"Cannot reject application from status '{app.status}'."}), 400

        data = request.get_json() or {}
        feedback = data.get('feedback')

        old_status = app.status
        app.status = 'Rejected'
        if feedback:
            app.feedback = feedback

        # Log status history
        history = ApplicationStatusHistory(
            application_id=app.id,
            old_status=old_status,
            new_status='Rejected',
            changed_by='company'
        )
        db.session.add(history)

        db.session.commit()
        cache.delete(f'company_dash_{company.id}')

        return jsonify({"message": "Application rejected"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500
