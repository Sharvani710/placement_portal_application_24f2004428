from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from models.models import db, cache, User, Company, Student, PlacementDrive, Application, Placement
from functools import wraps
from datetime import datetime

student_bp = Blueprint('student', __name__)

def student_required():
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            claims = get_jwt()
            if claims.get('role') != 'student':
                return jsonify({"error": "Forbidden", "message": "Student access required"}), 403
            
            user_id = get_jwt_identity()
            student = Student.query.filter_by(user_id=int(user_id)).first()
            if not student:
                return jsonify({"error": "Forbidden", "message": "Student profile not found"}), 403
            if student.is_blacklisted:
                return jsonify({"error": "Forbidden", "message": "Student is blacklisted. Contact admin."}), 403
            return fn(*args, **kwargs)
        return decorator
    return wrapper

@student_bp.route('/dashboard', methods=['GET'])
@jwt_required()
@student_required()
def get_dashboard():
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()
        
        cache_key = f'student_dash_{student.id}'
        cached_data = cache.get(cache_key)
        if cached_data:
            res = jsonify(cached_data)
            res.headers['X-Cache-Hit'] = 'True'
            return res, 200

        # Profile info
        profile_data = {
            "id": student.id,
            "full_name": student.full_name,
            "roll_number": student.roll_number,
            "branch": student.branch,
            "year": student.year,
            "cgpa": student.cgpa,
            "skills": student.skills
        }

        # Active Applications: Applied, Shortlisted, Interview
        active_apps = Application.query.filter(
            Application.student_id == student.id,
            Application.status.in_(['Applied', 'Shortlisted', 'Interview'])
        ).all()

        active_apps_list = []
        for app in active_apps:
            active_apps_list.append({
                "id": app.id,
                "drive_id": app.drive_id,
                "job_title": app.drive.job_title if app.drive else None,
                "company_name": app.drive.company.company_name if app.drive and app.drive.company else None,
                "status": app.status,
                "interview_date": app.interview_date.isoformat() if app.interview_date else None
            })

        # Interview schedules
        interviews = Application.query.filter(
            Application.student_id == student.id,
            Application.status == 'Interview'
        ).all()
        interview_list = []
        for iv in interviews:
            interview_list.append({
                "id": iv.id,
                "company_name": iv.drive.company.company_name if iv.drive and iv.drive.company else None,
                "job_title": iv.drive.job_title if iv.drive else None,
                "interview_date": iv.interview_date.isoformat() if iv.interview_date else None
            })

        # Placements: Selected, Placed
        placements = Placement.query.filter_by(student_id=student.id).all()
        placement_list = []
        for pl in placements:
            placement_list.append({
                "id": pl.id,
                "company_name": pl.company_placement.company_name if pl.company_placement else None,
                "job_title": pl.job_title,
                "salary_lpa": pl.salary_lpa,
                "joining_date": pl.joining_date.isoformat() if pl.joining_date else None,
                "status": pl.status
            })

        # Available drives: Active drives student hasn't applied to + meets eligibility
        applied_drive_ids = [app.drive_id for app in Application.query.filter_by(student_id=student.id).all()]
        active_drives = PlacementDrive.query.filter(
            PlacementDrive.status == 'Active',
            ~PlacementDrive.id.in_(applied_drive_ids) if applied_drive_ids else True
        ).all()

        available_drives_list = []
        for d in active_drives:
            # Check eligibility
            branches = [b.strip() for b in d.eligible_branches.split(',') if b.strip()]
            years = [y.strip() for y in d.eligible_years.split(',') if y.strip()]
            
            is_eligible = (
                student.cgpa >= d.min_cgpa and
                student.branch in branches and
                str(student.year) in years
            )

            if is_eligible:
                available_drives_list.append({
                    "id": d.id,
                    "company_name": d.company.company_name if d.company else None,
                    "job_title": d.job_title,
                    "salary_lpa": d.salary_lpa,
                    "min_cgpa": d.min_cgpa,
                    "application_deadline": d.application_deadline.isoformat() if d.application_deadline else None
                })

        result = {
            "profile": profile_data,
            "active_applications": active_apps_list,
            "interview_schedule": interview_list,
            "placements": placement_list,
            "available_drives": available_drives_list
        }

        cache.set(cache_key, result, timeout=60)
        
        res = jsonify(result)
        res.headers['X-Cache-Hit'] = 'False'
        return res, 200

    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/profile', methods=['GET'])
@jwt_required()
@student_required()
def get_profile():
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()
        if not student:
            return jsonify({"error": "Not Found", "message": "Student profile not found"}), 404

        return jsonify({
            "id": student.id,
            "full_name": student.full_name,
            "roll_number": student.roll_number,
            "branch": student.branch,
            "year": student.year,
            "cgpa": student.cgpa,
            "phone": student.phone,
            "skills": student.skills,
            "experience": student.experience,
            "resume_url": student.resume_url,
            "is_blacklisted": student.is_blacklisted
        }), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/profile', methods=['PUT'])
@jwt_required()
@student_required()
def update_profile():
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()
        if not student:
            return jsonify({"error": "Not Found", "message": "Student profile not found"}), 404

        data = request.get_json() or {}
        
        student.full_name = data.get('full_name', student.full_name)
        student.phone = data.get('phone', student.phone)
        student.branch = data.get('branch', student.branch)
        student.year = int(data.get('year', student.year))
        student.cgpa = float(data.get('cgpa', student.cgpa))
        student.skills = data.get('skills', student.skills)
        student.experience = data.get('experience', student.experience)
        student.resume_url = data.get('resume_url', student.resume_url)

        db.session.commit()

        # Invalidate dashboard cache
        cache.delete(f'student_dash_{student.id}')
        cache.delete('student_drives')

        return jsonify({
            "message": "Student profile updated successfully",
            "profile": {
                "id": student.id,
                "full_name": student.full_name,
                "roll_number": student.roll_number,
                "branch": student.branch,
                "year": student.year,
                "cgpa": student.cgpa,
                "phone": student.phone,
                "skills": student.skills,
                "experience": student.experience,
                "resume_url": student.resume_url
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/drives', methods=['GET'])
@jwt_required()
@student_required()
def get_drives():
    try:
        q = request.args.get('q', '')
        branch = request.args.get('branch', '')
        min_salary = request.args.get('min_salary', '')
        max_cgpa = request.args.get('max_cgpa', '')

        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()

        cache_key = f"student_drives_{student.id}_{q}_{branch}_{min_salary}_{max_cgpa}"
        cached_data = cache.get(cache_key)
        if cached_data:
            response = jsonify(cached_data)
            response.headers['X-Cache-Hit'] = 'True'
            return response, 200

        # Fetch active drives
        query = PlacementDrive.query.join(Company, PlacementDrive.company_id == Company.id).filter(PlacementDrive.status == 'Active')

        if q:
            query = query.filter(
                (PlacementDrive.job_title.ilike(f'%{q}%')) |
                (Company.company_name.ilike(f'%{q}%')) |
                (PlacementDrive.required_skills.ilike(f'%{q}%'))
            )
        
        if branch:
            query = query.filter(PlacementDrive.eligible_branches.ilike(f'%{branch}%'))
            
        if min_salary:
            try:
                query = query.filter(PlacementDrive.salary_lpa >= float(min_salary))
            except ValueError:
                pass

        if max_cgpa:
            try:
                query = query.filter(PlacementDrive.min_cgpa <= float(max_cgpa))
            except ValueError:
                pass

        drives = query.all()
        result = []
        for d in drives:
            # Check if student already applied
            applied = Application.query.filter_by(student_id=student.id, drive_id=d.id).first() is not None
            
            # Check eligibility
            branches = [b.strip() for b in d.eligible_branches.split(',') if b.strip()]
            years = [y.strip() for y in d.eligible_years.split(',') if y.strip()]
            
            is_eligible = (
                student.cgpa >= d.min_cgpa and
                student.branch in branches and
                str(student.year) in years
            )

            result.append({
                "id": d.id,
                "company_name": d.company.company_name if d.company else None,
                "job_title": d.job_title,
                "job_description": d.job_description,
                "required_skills": d.required_skills,
                "min_cgpa": d.min_cgpa,
                "eligible_branches": d.eligible_branches,
                "eligible_years": d.eligible_years,
                "salary_lpa": d.salary_lpa,
                "application_deadline": d.application_deadline.isoformat() if d.application_deadline else None,
                "interview_date": d.interview_date.isoformat() if d.interview_date else None,
                "already_applied": applied,
                "is_eligible": is_eligible
            })

        cache.set(cache_key, result, timeout=60)

        response = jsonify(result)
        response.headers['X-Cache-Hit'] = 'False'
        return response, 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/apply/<int:drive_id>', methods=['POST'])
@jwt_required()
@student_required()
def apply_to_drive(drive_id):
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()

        drive = PlacementDrive.query.get(drive_id)
        if not drive:
            return jsonify({"error": "Not Found", "message": "Placement drive not found"}), 404

        if drive.status != 'Active':
            return jsonify({"error": "Bad Request", "message": "Drive is not active or open for applications"}), 400

        # Check double application
        existing = Application.query.filter_by(student_id=student.id, drive_id=drive_id).first()
        if existing:
            return jsonify({"error": "Conflict", "message": "You have already applied to this drive"}), 409

        # Check eligibility
        branches = [b.strip() for b in drive.eligible_branches.split(',') if b.strip()]
        years = [y.strip() for y in drive.eligible_years.split(',') if y.strip()]
        
        is_eligible = (
            student.cgpa >= drive.min_cgpa and
            student.branch in branches and
            str(student.year) in years
        )

        if not is_eligible:
            return jsonify({"error": "Forbidden", "message": "You do not meet the eligibility criteria for this job"}), 403

        # Create Application
        app = Application(
            student_id=student.id,
            drive_id=drive_id,
            status='Applied'
        )
        db.session.add(app)
        db.session.commit()

        # Invalidate dashboard cache
        cache.delete(f'student_dash_{student.id}')
        cache.delete(f'company_dash_{drive.company_id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({
            "message": "Application submitted successfully",
            "application": {
                "id": app.id,
                "status": app.status,
                "application_date": app.application_date.isoformat()
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/applications', methods=['GET'])
@jwt_required()
@student_required()
def get_applications():
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()

        apps = Application.query.filter_by(student_id=student.id).order_by(Application.application_date.desc()).all()
        result = []
        for a in apps:
            result.append({
                "id": a.id,
                "drive_id": a.drive_id,
                "job_title": a.drive.job_title if a.drive else None,
                "company_name": a.drive.company.company_name if a.drive and a.drive.company else None,
                "application_date": a.application_date.isoformat() if a.application_date else None,
                "status": a.status,
                "interview_date": a.interview_date.isoformat() if a.interview_date else None,
                "feedback": a.feedback,
                "offer_letter_url": a.offer_letter_url
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/applications/<int:id>/withdraw', methods=['POST'])
@jwt_required()
@student_required()
def withdraw_application(id):
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()

        app = Application.query.get(id)
        if not app or app.student_id != student.id:
            return jsonify({"error": "Not Found", "message": "Application not found"}), 404

        if app.status != 'Applied':
            return jsonify({"error": "Bad Request", "message": "Cannot withdraw application after it has been reviewed"}), 400

        drive = app.drive
        db.session.delete(app)
        db.session.commit()

        # Invalidate cache
        cache.delete(f'student_dash_{student.id}')
        if drive:
            cache.delete(f'company_dash_{drive.company_id}')
        cache.delete('admin_dashboard_stats')

        return jsonify({"message": "Application withdrawn successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/history', methods=['GET'])
@jwt_required()
@student_required()
def get_placement_history():
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=int(user_id)).first()

        placements = Placement.query.filter_by(student_id=student.id).all()
        result = []
        for pl in placements:
            result.append({
                "id": pl.id,
                "company_name": pl.company_placement.company_name if pl.company_placement else None,
                "job_title": pl.job_title,
                "salary_lpa": pl.salary_lpa,
                "joining_date": pl.joining_date.isoformat() if pl.joining_date else None,
                "status": pl.status
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

# CSV export endpoints
@student_bp.route('/export', methods=['GET', 'POST'])
@jwt_required()
@student_required()
def export_applications():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        student = Student.query.filter_by(user_id=user.id).first()

        from tasks.export_job import export_student_applications
        # Trigger Celery job
        task = export_student_applications.delay(student.id, user.email)
        return jsonify({"message": "Export job triggered successfully", "task_id": task.id}), 202
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@student_bp.route('/export/status/<string:task_id>', methods=['GET'])
@jwt_required()
@student_required()
def export_status(task_id):
    try:
        # Check task status using Celery backend
        from celery.result import AsyncResult
        res = AsyncResult(task_id)
        
        status_info = {
            "task_id": task_id,
            "status": res.status,  # PENDING, STARTED, SUCCESS, FAILURE
        }
        
        if res.status == 'SUCCESS':
            # return download URL or result info
            status_info["download_url"] = f"/api/student/export/download/{task_id}"
            status_info["result"] = res.result
        elif res.status == 'FAILURE':
            status_info["error"] = str(res.result)
            
        return jsonify(status_info), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500
