from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from models.models import db, cache, User, Company, Student, PlacementDrive, Application, Placement
from functools import wraps
from datetime import datetime

admin_bp = Blueprint('admin', __name__)

def admin_required():
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            # Ensure JWT is verified and role is admin
            claims = get_jwt()
            if claims.get('role') != 'admin':
                return jsonify({"error": "Forbidden", "message": "Admin access required"}), 403
            return fn(*args, **kwargs)
        return decorator
    return wrapper

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
@admin_required()
def dashboard_stats():
    try:
        cache_key = 'admin_dashboard_stats'
        cached_data = cache.get(cache_key)
        if cached_data:
            response = jsonify(cached_data)
            response.headers['X-Cache-Hit'] = 'True'
            return response, 200

        total_students = Student.query.count()
        total_companies = Company.query.count()
        total_drives = PlacementDrive.query.count()
        total_applications = Application.query.count()
        
        pending_companies = Company.query.filter_by(approval_status='Pending').count()
        pending_drives = PlacementDrive.query.filter_by(status='Pending').count()
        active_drives = PlacementDrive.query.filter_by(status='Active').count()
        total_placements = Placement.query.count()

        data = {
            "total_students": total_students,
            "total_companies": total_companies,
            "total_drives": total_drives,
            "total_applications": total_applications,
            "pending_companies": pending_companies,
            "pending_drives": pending_drives,
            "active_drives": active_drives,
            "total_placements": total_placements
        }

        cache.set(cache_key, data, timeout=60)

        response = jsonify(data)
        response.headers['X-Cache-Hit'] = 'False'
        return response, 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/companies', methods=['GET'])
@jwt_required()
@admin_required()
def get_companies():
    try:
        q = request.args.get('q', '')
        status = request.args.get('status', '')

        cache_key = f"admin_companies_{q}_{status}"
        cached_data = cache.get(cache_key)
        if cached_data:
            response = jsonify(cached_data)
            response.headers['X-Cache-Hit'] = 'True'
            return response, 200

        query = Company.query.join(User, Company.user_id == User.id)

        if q:
            query = query.filter(
                (Company.company_name.ilike(f'%{q}%')) |
                (Company.industry.ilike(f'%{q}%')) |
                (Company.location.ilike(f'%{q}%'))
            )
        
        if status:
            query = query.filter(Company.approval_status == status)

        companies = query.all()
        result = []
        for c in companies:
            drive_count = PlacementDrive.query.filter_by(company_id=c.id).count()
            result.append({
                "id": c.id,
                "company_name": c.company_name,
                "industry": c.industry,
                "location": c.location,
                "website": c.website,
                "hr_contact": c.hr_contact,
                "hr_email": c.hr_email,
                "hr_phone": c.hr_phone,
                "description": c.description,
                "approval_status": c.approval_status,
                "is_blacklisted": c.is_blacklisted,
                "created_at": c.created_at.isoformat() if c.created_at else None,
                "total_drives": drive_count,
                "username": c.user.username if c.user else None
            })

        cache.set(cache_key, result, timeout=120)

        response = jsonify(result)
        response.headers['X-Cache-Hit'] = 'False'
        return response, 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/companies/<int:id>/approve', methods=['POST'])
@jwt_required()
@admin_required()
def approve_company(id):
    try:
        company = Company.query.get(id)
        if not company:
            return jsonify({"error": "Not Found", "message": "Company not found"}), 404

        company.approval_status = 'Approved'
        if company.user:
            company.user.is_active = True
        
        db.session.commit()
        # Invalidate dashboard cache
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Company approved successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/companies/<int:id>/reject', methods=['POST'])
@jwt_required()
@admin_required()
def reject_company(id):
    try:
        company = Company.query.get(id)
        if not company:
            return jsonify({"error": "Not Found", "message": "Company not found"}), 404

        company.approval_status = 'Rejected'
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Company registration rejected"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/companies/<int:id>/blacklist', methods=['POST'])
@jwt_required()
@admin_required()
def blacklist_company(id):
    try:
        company = Company.query.get(id)
        if not company:
            return jsonify({"error": "Not Found", "message": "Company not found"}), 404

        # Toggle blacklisted status
        new_status = not company.is_blacklisted
        company.is_blacklisted = new_status
        if company.user:
            company.user.is_blacklisted = new_status
        
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({
            "message": "Company blacklisted status updated",
            "is_blacklisted": new_status
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/companies/<int:id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_company(id):
    try:
        company = Company.query.get(id)
        if not company:
            return jsonify({"error": "Not Found", "message": "Company not found"}), 404

        user = company.user
        
        # Cascades will delete associated drives and applications
        db.session.delete(company)
        if user:
            db.session.delete(user)
            
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Company and account deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/students', methods=['GET'])
@jwt_required()
@admin_required()
def get_students():
    try:
        q = request.args.get('q', '')
        branch = request.args.get('branch', '')

        cache_key = f"admin_students_{q}_{branch}"
        cached_data = cache.get(cache_key)
        if cached_data:
            response = jsonify(cached_data)
            response.headers['X-Cache-Hit'] = 'True'
            return response, 200

        query = Student.query.join(User, Student.user_id == User.id)

        if q:
            query = query.filter(
                (Student.full_name.ilike(f'%{q}%')) |
                (Student.roll_number.ilike(f'%{q}%')) |
                (User.email.ilike(f'%{q}%'))
            )

        if branch:
            query = query.filter(Student.branch == branch)

        students = query.all()
        result = []
        for s in students:
            app_count = Application.query.filter_by(student_id=s.id).count()
            result.append({
                "id": s.id,
                "full_name": s.full_name,
                "roll_number": s.roll_number,
                "branch": s.branch,
                "year": s.year,
                "cgpa": s.cgpa,
                "phone": s.phone,
                "skills": s.skills,
                "experience": s.experience,
                "resume_url": s.resume_url,
                "is_blacklisted": s.is_blacklisted,
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "total_applications": app_count,
                "email": s.user.email if s.user else None
            })

        cache.set(cache_key, result, timeout=180)

        response = jsonify(result)
        response.headers['X-Cache-Hit'] = 'False'
        return response, 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/students/<int:id>/blacklist', methods=['POST'])
@jwt_required()
@admin_required()
def blacklist_student(id):
    try:
        student = Student.query.get(id)
        if not student:
            return jsonify({"error": "Not Found", "message": "Student not found"}), 404

        new_status = not student.is_blacklisted
        student.is_blacklisted = new_status
        if student.user:
            student.user.is_blacklisted = new_status
        
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({
            "message": "Student blacklisted status updated",
            "is_blacklisted": new_status
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/students/<int:id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_student(id):
    try:
        student = Student.query.get(id)
        if not student:
            return jsonify({"error": "Not Found", "message": "Student not found"}), 404

        user = student.user
        
        db.session.delete(student)
        if user:
            db.session.delete(user)
            
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Student and account deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/drives', methods=['GET'])
@jwt_required()
@admin_required()
def get_drives():
    try:
        status = request.args.get('status', '')
        company_id = request.args.get('company_id', '')

        query = PlacementDrive.query.join(Company, PlacementDrive.company_id == Company.id)

        if status:
            query = query.filter(PlacementDrive.status == status)
        if company_id:
            query = query.filter(PlacementDrive.company_id == int(company_id))

        drives = query.all()
        result = []
        for d in drives:
            app_count = Application.query.filter_by(drive_id=d.id).count()
            result.append({
                "id": d.id,
                "company_id": d.company_id,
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
                "status": d.status,
                "created_at": d.created_at.isoformat() if d.created_at else None,
                "application_count": app_count
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/drives/<int:id>/approve', methods=['POST'])
@jwt_required()
@admin_required()
def approve_drive(id):
    try:
        drive = PlacementDrive.query.get(id)
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found"}), 404

        drive.status = 'Active'
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Drive approved and is now Active"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/drives/<int:id>/reject', methods=['POST'])
@jwt_required()
@admin_required()
def reject_drive(id):
    try:
        drive = PlacementDrive.query.get(id)
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found"}), 404

        drive.status = 'Rejected'
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Drive proposal rejected"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/drives/<int:id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_drive(id):
    try:
        drive = PlacementDrive.query.get(id)
        if not drive:
            return jsonify({"error": "Not Found", "message": "Drive not found"}), 404

        db.session.delete(drive)
        db.session.commit()
        cache.delete('admin_dashboard_stats')
        return jsonify({"message": "Drive deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/applications', methods=['GET'])
@jwt_required()
@admin_required()
def get_applications():
    try:
        drive_id = request.args.get('drive_id')
        student_id = request.args.get('student_id')
        status = request.args.get('status')

        query = Application.query

        if drive_id:
            query = query.filter_by(drive_id=int(drive_id))
        if student_id:
            query = query.filter_by(student_id=int(student_id))
        if status:
            query = query.filter_by(status=status)

        applications = query.all()
        result = []
        for app in applications:
            result.append({
                "id": app.id,
                "student_id": app.student_id,
                "student_name": app.student.full_name if app.student else None,
                "student_roll": app.student.roll_number if app.student else None,
                "student_branch": app.student.branch if app.student else None,
                "student_cgpa": app.student.cgpa if app.student else None,
                "drive_id": app.drive_id,
                "drive_title": app.drive.job_title if app.drive else None,
                "company_name": app.drive.company.company_name if app.drive and app.drive.company else None,
                "application_date": app.application_date.isoformat() if app.application_date else None,
                "status": app.status,
                "feedback": app.feedback,
                "interview_date": app.interview_date.isoformat() if app.interview_date else None,
                "offer_letter_url": app.offer_letter_url
            })

        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@admin_bp.route('/history', methods=['GET'])
@jwt_required()
@admin_required()
def get_history():
    try:
        company_id = request.args.get('company_id')
        student_id = request.args.get('student_id')
        start_date_str = request.args.get('start_date')
        end_date_str = request.args.get('end_date')

        # Applications query
        app_query = Application.query
        if company_id:
            app_query = app_query.join(PlacementDrive).filter(PlacementDrive.company_id == int(company_id))
        if student_id:
            app_query = app_query.filter(Application.student_id == int(student_id))
        if start_date_str:
            try:
                start_date = datetime.fromisoformat(start_date_str)
                app_query = app_query.filter(Application.application_date >= start_date)
            except ValueError:
                pass
        if end_date_str:
            try:
                end_date = datetime.fromisoformat(end_date_str)
                app_query = app_query.filter(Application.application_date <= end_date)
            except ValueError:
                pass

        applications = app_query.all()
        app_list = []
        for app in applications:
            app_list.append({
                "id": app.id,
                "student_name": app.student.full_name if app.student else None,
                "student_roll": app.student.roll_number if app.student else None,
                "company_name": app.drive.company.company_name if app.drive and app.drive.company else None,
                "drive_title": app.drive.job_title if app.drive else None,
                "application_date": app.application_date.isoformat() if app.application_date else None,
                "status": app.status,
                "feedback": app.feedback,
                "interview_date": app.interview_date.isoformat() if app.interview_date else None
            })

        # Placements query
        place_query = Placement.query
        if company_id:
            place_query = place_query.filter_by(company_id=int(company_id))
        if student_id:
            place_query = place_query.filter_by(student_id=int(student_id))
        if start_date_str:
            try:
                start_date = datetime.fromisoformat(start_date_str)
                place_query = place_query.filter(Placement.created_at >= start_date)
            except ValueError:
                pass
        if end_date_str:
            try:
                end_date = datetime.fromisoformat(end_date_str)
                place_query = place_query.filter(Placement.created_at <= end_date)
            except ValueError:
                pass

        placements = place_query.all()
        place_list = []
        for pl in placements:
            place_list.append({
                "id": pl.id,
                "student_name": pl.student_placement.full_name if pl.student_placement else None,
                "student_roll": pl.student_placement.roll_number if pl.student_placement else None,
                "company_name": pl.company_placement.company_name if pl.company_placement else None,
                "job_title": pl.job_title,
                "salary_lpa": pl.salary_lpa,
                "joining_date": pl.joining_date.isoformat() if pl.joining_date else None,
                "status": pl.status,
                "created_at": pl.created_at.isoformat() if pl.created_at else None
            })

        return jsonify({
            "applications": app_list,
            "placements": place_list
        }), 200

    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

