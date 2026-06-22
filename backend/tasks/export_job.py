from celery_worker import celery
from models.models import db, mail, Application, Student, User
from flask_mail import Message
from flask import current_app
import csv
import os
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

@celery.task
def export_student_applications(student_id, email):
    try:
        student = Student.query.get(student_id)
        if not student:
            return f"Error: Student ID {student_id} not found"

        apps = Application.query.filter_by(student_id=student_id).all()

        # Resolve directory safely on both Windows and Linux
        if os.name == 'nt':
            # Windows path
            export_dir = "C:\\tmp\\exports"
        else:
            # Unix path
            export_dir = "/tmp/exports"

        os.makedirs(export_dir, exist_ok=True)

        date_str = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
        file_name = f"student_{student_id}_{date_str}.csv"
        file_path = os.path.join(export_dir, file_name)

        # Columns
        headers = [
            'Application ID', 'Company Name', 'Drive Title', 
            'Job Description', 'Application Date', 'Status', 
            'Interview Date', 'Feedback', 'Salary LPA'
        ]

        with open(file_path, mode='w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(headers)

            for app in apps:
                company_name = app.drive.company.company_name if app.drive and app.drive.company else "N/A"
                drive_title = app.drive.job_title if app.drive else "N/A"
                job_desc = app.drive.job_description if app.drive else "N/A"
                app_date = app.application_date.isoformat() if app.application_date else "N/A"
                iv_date = app.interview_date.isoformat() if app.interview_date else "N/A"
                salary = app.drive.salary_lpa if app.drive else 0.0

                writer.writerow([
                    app.id,
                    company_name,
                    drive_title,
                    job_desc,
                    app_date,
                    app.status,
                    iv_date,
                    app.feedback or "",
                    salary
                ])

        # Send Email with Attachment
        sender_email = current_app.config.get('MAIL_USERNAME', 'admin@placementportal.com')
        
        msg = Message(
            subject="Your Application History Export",
            sender=sender_email,
            recipients=[email]
        )
        msg.body = "Your application history is attached."

        with open(file_path, 'rb') as fp:
            msg.attach(
                filename=file_name,
                content_type="text/csv",
                data=fp.read()
            )

        mail.send(msg)
        logger.info(f"CSV Export emailed to student {email}. File saved at {file_path}")
        return file_path

    except Exception as e:
        logger.error(f"Error in export_student_applications: {str(e)}")
        raise e
