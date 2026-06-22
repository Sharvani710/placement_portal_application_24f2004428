from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models.models import db, User, Company, Student
from werkzeug.security import generate_password_hash

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json() or {}
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        confirm_password = data.get('confirm_password')
        role = data.get('role')
        full_name = data.get('full_name')

        # Validation
        if not all([username, email, password, confirm_password, role, full_name]):
            return jsonify({"error": "Bad Request", "message": "All fields are required"}), 400

        if role not in ['company', 'student']:
            return jsonify({"error": "Bad Request", "message": "Role must be 'company' or 'student'"}), 400

        if password != confirm_password:
            return jsonify({"error": "Bad Request", "message": "Passwords do not match"}), 400

        # Check conflict
        if User.query.filter_by(username=username).first():
            return jsonify({"error": "Conflict", "message": "Username already taken"}), 409

        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Conflict", "message": "Email already registered"}), 409

        # Register User
        user = User(username=username, email=email, role=role, is_active=True, is_blacklisted=False)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        if role == 'company':
            company_name = data.get('company_name') or f"{full_name}'s Company"
            industry = data.get('industry', '')
            location = data.get('location', '')
            hr_contact = data.get('hr_contact', full_name)
            hr_phone = data.get('hr_phone', '')
            website = data.get('website', '')
            description = data.get('description', '')

            # Create Company in 'Pending' approval status
            company = Company(
                user_id=user.id,
                company_name=company_name,
                industry=industry,
                location=location,
                website=website,
                hr_contact=hr_contact,
                hr_email=email,
                hr_phone=hr_phone,
                description=description,
                approval_status='Pending',
                is_blacklisted=False
            )
            db.session.add(company)
            db.session.commit()

        elif role == 'student':
            roll_number = data.get('roll_number')
            branch = data.get('branch', '')
            year = data.get('year')
            cgpa = data.get('cgpa')
            phone = data.get('phone', '')
            skills = data.get('skills', '')
            experience = data.get('experience', '')
            resume_url = data.get('resume_url', '')

            if not roll_number:
                # Rollback user creation if roll_number is missing
                db.session.delete(user)
                db.session.commit()
                return jsonify({"error": "Bad Request", "message": "Roll number is required for students"}), 400

            if Student.query.filter_by(roll_number=roll_number).first():
                db.session.delete(user)
                db.session.commit()
                return jsonify({"error": "Conflict", "message": "Roll number already exists"}), 409

            try:
                year_val = int(year) if year else 1
                cgpa_val = float(cgpa) if cgpa else 0.0
            except ValueError:
                db.session.delete(user)
                db.session.commit()
                return jsonify({"error": "Bad Request", "message": "Invalid year or CGPA format"}), 400

            # Create Student Profile
            student = Student(
                user_id=user.id,
                full_name=full_name,
                roll_number=roll_number,
                branch=branch,
                year=year_val,
                cgpa=cgpa_val,
                phone=phone,
                skills=skills,
                experience=experience,
                resume_url=resume_url,
                is_blacklisted=False
            )
            db.session.add(student)
            db.session.commit()

        # Generate Token
        token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
        
        user_info = {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }

        return jsonify({
            "message": "User registered successfully",
            "token": token,
            "user": user_info,
            "role": user.role
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json() or {}
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({"error": "Bad Request", "message": "Username and password are required"}), 400

        user = User.query.filter_by(username=username).first()
        if not user:
            return jsonify({"error": "Unauthorized", "message": "Invalid credentials"}), 401

        if user.is_blacklisted:
            return jsonify({"error": "Forbidden", "message": "Account blacklisted. Contact admin."}), 403

        if user.role == 'company':
            company = Company.query.filter_by(user_id=user.id).first()
            if company:
                if company.approval_status == 'Pending':
                    return jsonify({"error": "Forbidden", "message": "Account pending approval"}), 403
                elif company.approval_status == 'Rejected':
                    return jsonify({"error": "Forbidden", "message": "Registration rejected"}), 403
                if company.is_blacklisted:
                    return jsonify({"error": "Forbidden", "message": "Company is blacklisted. Contact admin."}), 403

        if user.role == 'student':
            student = Student.query.filter_by(user_id=user.id).first()
            if student and student.is_blacklisted:
                return jsonify({"error": "Forbidden", "message": "Account blacklisted. Contact admin."}), 403

        if not user.check_password(password):
            return jsonify({"error": "Unauthorized", "message": "Invalid credentials"}), 401

        token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})

        profile_complete = True
        if user.role == 'student':
            student = Student.query.filter_by(user_id=user.id).first()
            if not student or not student.roll_number or not student.branch:
                profile_complete = False
        elif user.role == 'company':
            company = Company.query.filter_by(user_id=user.id).first()
            if not company or not company.company_name:
                profile_complete = False

        return jsonify({
            "token": token,
            "user_id": user.id,
            "role": user.role,
            "username": user.username,
            "profile_complete": profile_complete
        }), 200

    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user:
            return jsonify({"error": "Not Found", "message": "User not found"}), 404

        user_data = {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            "is_blacklisted": user.is_blacklisted,
            "created_at": user.created_at.isoformat() if user.created_at else None
        }

        if user.role == 'student':
            student = Student.query.filter_by(user_id=user.id).first()
            if student:
                user_data["profile"] = {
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
                }
            else:
                user_data["profile"] = None

        elif user.role == 'company':
            company = Company.query.filter_by(user_id=user.id).first()
            if company:
                user_data["profile"] = {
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
                }
            else:
                user_data["profile"] = None
        else:
            user_data["profile"] = None

        return jsonify(user_data), 200

    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500

@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    # Client discards JWT, returning generic success
    return jsonify({"message": "Logged out successfully"}), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user:
            return jsonify({"error": "Not Found", "message": "User not found"}), 404

        return jsonify({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }), 200
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500
