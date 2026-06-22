import os
from flask import Flask
from models.models import db, User, Company, Student, PlacementDrive, Application, Placement
from config import Config

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)
    return app

def seed_db():
    app = create_app()
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Database tables created successfully.")
        
        # Check if admin already exists
        admin_user = User.query.filter_by(username='admin').first()
        if admin_user:
            print("Admin user already exists. Seeding skipped.")
            return

        # Seed admin
        admin = User(username='admin', email='admin@ppa.com', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()
        print("Admin user seeded successfully.")

        # Seed company user and profile
        company_user = User(username='techcorp', email='hr@techcorp.com', role='company')
        company_user.set_password('tech123')
        db.session.add(company_user)
        db.session.commit()
        
        company_profile = Company(
            user_id=company_user.id,
            company_name='TechCorp Solutions',
            industry='Information Technology',
            location='Bangalore',
            approval_status='Approved',
            hr_contact='John HR',
            hr_email='hr@techcorp.com',
            hr_phone='1234567890',
            website='https://techcorp.com',
            description='A leading technology services and solutions provider.'
        )
        db.session.add(company_profile)
        db.session.commit()
        print("Company user and profile seeded successfully.")

        # Seed student1 (john)
        student1_user = User(username='john', email='john@student.com', role='student')
        student1_user.set_password('john123')
        db.session.add(student1_user)
        db.session.commit()

        student1_profile = Student(
            user_id=student1_user.id,
            full_name='John Doe',
            roll_number='24F001',
            branch='CSE',
            year=3,
            cgpa=8.5,
            phone='9876543210',
            skills='Python,Flask,SQL',
            experience='Internship at local software shop',
            resume_url='http://example.com/resume/john.pdf'
        )
        db.session.add(student1_profile)
        db.session.commit()
        print("Student John Doe seeded successfully.")

        # Seed student2 (sara)
        student2_user = User(username='sara', email='sara@student.com', role='student')
        student2_user.set_password('sara123')
        db.session.add(student2_user)
        db.session.commit()

        student2_profile = Student(
            user_id=student2_user.id,
            full_name='Sara Smith',
            roll_number='24F002',
            branch='ECE',
            year=3,
            cgpa=7.8,
            phone='9876543211',
            skills='Java,Spring,MySQL',
            experience='Academic projects in Java',
            resume_url='http://example.com/resume/sara.pdf'
        )
        db.session.add(student2_profile)
        db.session.commit()
        print("Student Sara Smith seeded successfully.")

        # Seed 3 PlacementDrives for techcorp
        from datetime import datetime, timedelta
        
        drive1 = PlacementDrive(
            company_id=company_profile.id,
            job_title='Software Engineer',
            job_description='Develop backend APIs and core services.',
            required_skills='Python,Flask,SQL',
            min_cgpa=7.0,
            eligible_branches='CSE,IT,ECE',
            eligible_years='3,4',
            salary_lpa=12.0,
            application_deadline=datetime.utcnow() + timedelta(days=10),
            interview_date=datetime.utcnow() + timedelta(days=15),
            status='Active'
        )
        drive2 = PlacementDrive(
            company_id=company_profile.id,
            job_title='Data Analyst',
            job_description='Analyze dataset and write SQL queries for business intelligence.',
            required_skills='SQL,Python,Pandas',
            min_cgpa=7.5,
            eligible_branches='CSE,IT',
            eligible_years='3,4',
            salary_lpa=10.0,
            application_deadline=datetime.utcnow() + timedelta(days=5),
            interview_date=datetime.utcnow() + timedelta(days=8),
            status='Active'
        )
        drive3 = PlacementDrive(
            company_id=company_profile.id,
            job_title='DevOps Engineer',
            job_description='Build deployment pipeline and automate infrastructure.',
            required_skills='Docker,Kubernetes,AWS',
            min_cgpa=6.5,
            eligible_branches='CSE,ECE,EEE',
            eligible_years='4',
            salary_lpa=14.0,
            application_deadline=datetime.utcnow() + timedelta(days=20),
            interview_date=datetime.utcnow() + timedelta(days=25),
            status='Pending'
        )
        db.session.add_all([drive1, drive2, drive3])
        db.session.commit()
        print("3 Placement drives seeded successfully.")

        # Seed 1 Application: john applied for Drive 1, status=Applied
        app1 = Application(
            student_id=student1_profile.id,
            drive_id=drive1.id,
            status='Applied'
        )
        db.session.add(app1)
        db.session.commit()
        print("Initial application seeded successfully.")

if __name__ == '__main__':
    seed_db()
