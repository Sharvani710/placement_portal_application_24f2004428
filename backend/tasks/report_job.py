from celery_worker import celery
from models.models import db, mail, Company, Student, PlacementDrive, Application, Placement
from flask_mail import Message
from flask import current_app
from datetime import datetime, timedelta
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)

@celery.task
def generate_monthly_report():
    try:
        now = datetime.utcnow()
        # Calculate last month range
        first_of_this_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        last_of_last_month = first_of_this_month - timedelta(seconds=1)
        first_of_last_month = last_of_last_month.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        month_name = first_of_last_month.strftime("%B")
        year_val = first_of_last_month.year

        # 1. Drives conducted
        drives_conducted = PlacementDrive.query.filter(
            PlacementDrive.created_at >= first_of_last_month,
            PlacementDrive.created_at <= last_of_last_month
        ).count()

        # 2. Students applied
        students_applied = Application.query.filter(
            Application.application_date >= first_of_last_month,
            Application.application_date <= last_of_last_month
        ).count()

        # 3. Students selected
        students_selected = Application.query.filter(
            Application.status == 'Selected',
            Application.application_date >= first_of_last_month,
            Application.application_date <= last_of_last_month
        ).count()

        # 4. Companies participated
        companies_participated = db.session.query(PlacementDrive.company_id).filter(
            PlacementDrive.created_at >= first_of_last_month,
            PlacementDrive.created_at <= last_of_last_month
        ).distinct().count()

        # 5. Top companies by applications
        top_comps_query = db.session.query(
            Company.company_name,
            func.count(Application.id).label('app_count')
        ).join(PlacementDrive, PlacementDrive.company_id == Company.id)\
         .join(Application, Application.drive_id == PlacementDrive.id)\
         .filter(
             Application.application_date >= first_of_last_month,
             Application.application_date <= last_of_last_month
         ).group_by(Company.company_name)\
         .order_by(func.count(Application.id).desc())\
         .limit(5).all()

        # 6. Branch wise placements
        branch_placements_query = db.session.query(
            Student.branch,
            func.count(Placement.id).label('pl_count')
        ).join(Student, Placement.student_id == Student.id)\
         .filter(
             Placement.created_at >= first_of_last_month,
             Placement.created_at <= last_of_last_month
         ).group_by(Student.branch).all()

        # Construct HTML Email
        report_html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: 'Outfit', Arial, sans-serif; background-color: #f4f6f9; color: #333; }}
                .container {{ max-width: 800px; margin: 30px auto; background: #fff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }}
                .header {{ text-align: center; border-bottom: 2px solid #0d6efd; padding-bottom: 15px; margin-bottom: 25px; }}
                h2 {{ color: #0d6efd; margin-top: 0; }}
                .table {{ width: 100%; border-collapse: collapse; margin-bottom: 25px; }}
                .table th, .table td {{ padding: 12px; border: 1px solid #dee2e6; text-align: left; }}
                .table th {{ background-color: #f8f9fa; color: #495057; font-weight: bold; }}
                .badge {{ display: inline-block; padding: 5px 10px; border-radius: 50px; font-size: 0.85em; font-weight: bold; }}
                .bg-primary {{ background-color: #0d6efd; color: #fff; }}
                .bg-success {{ background-color: #198754; color: #fff; }}
                .footer {{ text-align: center; font-size: 0.8em; color: #6c757d; border-top: 1px solid #dee2e6; padding-top: 15px; margin-top: 30px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>🎓 Monthly Placement Report</h2>
                    <p style="color:#6c757d; margin:0;">For Period: {month_name} {year_val}</p>
                </div>
                
                <h3>Summary Statistics</h3>
                <table class="table">
                    <tr><th>Metric</th><th>Value</th></tr>
                    <tr><td>Drives Conducted</td><td><strong>{drives_conducted}</strong></td></tr>
                    <tr><td>Total Applications</td><td><strong>{students_applied}</strong></td></tr>
                    <tr><td>Selected Candidates (Offers)</td><td><strong>{students_selected}</strong></td></tr>
                    <tr><td>Active Companies Participated</td><td><strong>{companies_participated}</strong></td></tr>
                </table>
                
                <h3>Top Recruiter Companies (By Volume)</h3>
                <table class="table">
                    <thead>
                        <tr><th>Company Name</th><th>Applications Received</th></tr>
                    </thead>
                    <tbody>
        """
        for name, cnt in top_comps_query:
            report_html += f"<tr><td>{name}</td><td>{cnt}</td></tr>"
        if not top_comps_query:
            report_html += "<tr><td colspan='2' style='text-align:center; color:#888;'>No companies data for this period</td></tr>"

        report_html += """
                    </tbody>
                </table>
                
                <h3>Branch-wise Placement Stats</h3>
                <table class="table">
                    <thead>
                        <tr><th>Student Branch</th><th>Offers Secured</th></tr>
                    </thead>
                    <tbody>
        """
        for branch, cnt in branch_placements_query:
            report_html += f"<tr><td>{branch}</td><td><span class='badge bg-success'>{cnt}</span></td></tr>"
        if not branch_placements_query:
            report_html += "<tr><td colspan='2' style='text-align:center; color:#888;'>No placements logged for this period</td></tr>"

        report_html += f"""
                    </tbody>
                </table>
                
                <div class="footer">
                    <p>This report was generated automatically by the PPA-V2 Worker Engine.</p>
                </div>
            </div>
        </body>
        </html>
        """

        # Send email to Admin
        admin_email = current_app.config.get('ADMIN_EMAIL', 'admin@placementportal.com')
        sender_email = current_app.config.get('MAIL_USERNAME', 'admin@placementportal.com')

        msg = Message(
            subject=f"Monthly Placement Report - {month_name} {year_val}",
            sender=sender_email,
            recipients=[admin_email],
            html=report_html
        )
        mail.send(msg)
        logger.info(f"Monthly Placement Report sent to Admin ({admin_email}).")
        return "Report generated and emailed."

    except Exception as e:
        logger.error(f"Error executing generate_monthly_report: {str(e)}")
        return f"Error: {str(e)}"
