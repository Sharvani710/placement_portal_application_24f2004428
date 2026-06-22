from celery_worker import celery
from models.models import db, mail, Application, Student, User
from flask_mail import Message
from datetime import datetime, timedelta
from flask import current_app
import logging

logger = logging.getLogger(__name__)

@celery.task
def send_interview_reminders():
    try:
        now = datetime.utcnow()
        tomorrow = now + timedelta(days=1)
        
        # Query applications in 'Interview' status with interview_date within next 24 hours
        apps = Application.query.filter(
            Application.status == 'Interview',
            Application.interview_date >= now,
            Application.interview_date <= tomorrow
        ).all()
        
        reminders_sent = 0
        sender_email = current_app.config.get('MAIL_USERNAME', 'admin@placementportal.com')

        for app in apps:
            student = app.student
            if not student or not student.user:
                continue
                
            student_email = student.user.email
            company_name = app.drive.company.company_name if app.drive and app.drive.company else "Company"
            job_title = app.drive.job_title if app.drive else "Job Profile"
            interview_time = app.interview_date.strftime("%Y-%m-%d %I:%M %p")

            msg = Message(
                subject=f"Interview Reminder - {company_name} Tomorrow",
                sender=sender_email,
                recipients=[student_email]
            )
            msg.body = f"Dear {student.full_name},\n\nThis is a reminder of your interview with {company_name} for the post of {job_title} on {interview_time}.\n\nGood Luck!\n\nBest Regards,\nPlacement Cell"
            
            try:
                mail.send(msg)
                reminders_sent += 1
            except Exception as mail_err:
                logger.error(f"Failed to send email to {student_email}: {str(mail_err)}")
                
        logger.info(f"Completed send_interview_reminders. Sent {reminders_sent} notifications.")
        return f"Reminders sent: {reminders_sent}"
    except Exception as e:
        logger.error(f"Error executing send_interview_reminders: {str(e)}")
        return f"Error: {str(e)}"
