from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from flask_caching import Cache
from flask_mail import Mail
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()
cache = Cache()
mail = Mail()

class User(db.Model):
    __tablename__ = 'user'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'admin' / 'company' / 'student'
    is_active = db.Column(db.Boolean, default=True)
    is_blacklisted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    company = db.relationship('Company', backref='user', uselist=False, cascade='all, delete-orphan')
    student = db.relationship('Student', backref='user', uselist=False, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.username} ({self.role})>"

class Company(db.Model):
    __tablename__ = 'company'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    company_name = db.Column(db.String(100), nullable=False)
    industry = db.Column(db.String(50))
    location = db.Column(db.String(100))
    website = db.Column(db.String(200))
    hr_contact = db.Column(db.String(100))
    hr_email = db.Column(db.String(120))
    hr_phone = db.Column(db.String(20))
    description = db.Column(db.Text)
    approval_status = db.Column(db.String(20), default='Pending')  # 'Pending'/'Approved'/'Rejected'
    is_blacklisted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    drives = db.relationship('PlacementDrive', backref='company', lazy=True, cascade='all, delete-orphan')
    placements = db.relationship('Placement', backref='company_placement', lazy=True)

    def __repr__(self):
        return f"<Company {self.company_name}>"

class Student(db.Model):
    __tablename__ = 'student'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    roll_number = db.Column(db.String(50), unique=True, nullable=False)
    branch = db.Column(db.String(50))
    year = db.Column(db.Integer)
    cgpa = db.Column(db.Float)
    phone = db.Column(db.String(20))
    skills = db.Column(db.Text)  # comma separated
    experience = db.Column(db.Text)
    resume_url = db.Column(db.String(200))
    is_blacklisted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    applications = db.relationship('Application', backref='student', lazy=True, cascade='all, delete-orphan')
    placements = db.relationship('Placement', backref='student_placement', lazy=True)

    def __repr__(self):
        return f"<Student {self.full_name} ({self.roll_number})>"

class PlacementDrive(db.Model):
    __tablename__ = 'placement_drive'
    
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('company.id'), nullable=False)
    job_title = db.Column(db.String(100), nullable=False)
    job_description = db.Column(db.Text)
    required_skills = db.Column(db.Text)  # comma separated
    min_cgpa = db.Column(db.Float, default=0.0)
    eligible_branches = db.Column(db.Text)  # comma separated
    eligible_years = db.Column(db.Text)  # comma separated
    salary_lpa = db.Column(db.Float)
    application_deadline = db.Column(db.DateTime)
    interview_date = db.Column(db.DateTime, nullable=True)
    status = db.Column(db.String(20), default='Pending')  # 'Pending'/'Approved'/'Active'/'Closed'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    applications = db.relationship('Application', backref='drive', lazy=True, cascade='all, delete-orphan')
    placements = db.relationship('Placement', backref='drive_placement', lazy=True)

    def __repr__(self):
        return f"<PlacementDrive {self.job_title} at Company ID {self.company_id}>"

class Application(db.Model):
    __tablename__ = 'application'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=False)
    drive_id = db.Column(db.Integer, db.ForeignKey('placement_drive.id'), nullable=False)
    application_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='Applied')  # 'Applied'/'Shortlisted'/'Interview'/'Selected'/'Rejected'/'Placed'
    feedback = db.Column(db.Text, nullable=True)
    interview_date = db.Column(db.DateTime, nullable=True)
    offer_letter_url = db.Column(db.String(200), nullable=True)

    def __repr__(self):
        return f"<Application Student ID {self.student_id} for Drive ID {self.drive_id}>"

class Placement(db.Model):
    __tablename__ = 'placement'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=False)
    company_id = db.Column(db.Integer, db.ForeignKey('company.id'), nullable=False)
    drive_id = db.Column(db.Integer, db.ForeignKey('placement_drive.id'), nullable=False)
    job_title = db.Column(db.String(100))
    salary_lpa = db.Column(db.Float)
    joining_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(20), default='Offered')  # 'Offered'/'Accepted'/'Rejected'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Placement Student ID {self.student_id} at Company ID {self.company_id}>"

class ApplicationStatusHistory(db.Model):
    __tablename__ = 'application_status_history'
    
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('application.id'), nullable=False)
    old_status = db.Column(db.String(20))
    new_status = db.Column(db.String(20), nullable=False)
    changed_at = db.Column(db.DateTime, default=datetime.utcnow)
    changed_by = db.Column(db.String(20), nullable=False)  # 'admin'/'company'/'student'

    # Relationship
    application = db.relationship('Application', backref=db.backref('status_history', lazy=True, cascade='all, delete-orphan'))

    def __repr__(self):
        return f"<ApplicationStatusHistory App ID {self.application_id}: {self.old_status} -> {self.new_status}>"

