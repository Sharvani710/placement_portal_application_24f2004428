import os
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.graphics.shapes import Drawing, Rect, String as DString, Line

def create_report_pdf(filename="App_Dev_Project_Report.pdf"):
    # Target exactly 2 pages. Page margins set to 36pt (0.5 inch) for compact fitting
    doc = SimpleDocTemplate(
        filename,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom Styles for neatness and fitting
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=16,
        alignment=1, # Center
        spaceAfter=12,
        textColor=colors.HexColor('#1A365D')
    )

    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=12,
        spaceBefore=8,
        spaceAfter=4,
        textColor=colors.HexColor('#2B6CB0')
    )

    body_style = ParagraphStyle(
        'BodyCompact',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=10.5,
        spaceAfter=4,
        textColor=colors.HexColor('#2D3748')
    )

    bold_body_style = ParagraphStyle(
        'BoldBodyCompact',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=9.5,
        textColor=colors.white
    )

    table_body_style = ParagraphStyle(
        'TableBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.5,
        leading=9
    )

    story = []

    # --- PAGE 1 ---
    story.append(Paragraph("App Dev Project Report", title_style))
    story.append(Spacer(1, 4))

    # 1. Student Details
    story.append(Paragraph("1. Student Details", heading_style))
    details_data = [
        [Paragraph("Name:", bold_body_style), Paragraph("Pashikanti Sharvani", body_style)],
        [Paragraph("Roll Number:", bold_body_style), Paragraph("24f2004428", body_style)],
        [Paragraph("Email:", bold_body_style), Paragraph("24f2004428@ds.study.iitm.ac.in", body_style)],
        [Paragraph("About Me:", bold_body_style), Paragraph("I am a student of the IIT Madras BS Degree in Data Science & Applications. I have a deep interest in full-stack web application development, responsive client-side routing, caching optimization, and engineering secure role-based databases.", body_style)]
    ]
    t_details = Table(details_data, colWidths=[80, 440])
    t_details.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(t_details)
    story.append(Spacer(1, 6))

    # 2. Project Details
    story.append(Paragraph("2. Project Details", heading_style))
    proj_data = [
        [Paragraph("Project Title:", bold_body_style), Paragraph("Placement Portal Application V2 (PPA-V2)", body_style)],
        [Paragraph("Problem Statement:", bold_body_style), Paragraph("To design and build a secure, responsive, and automated web-based Placement Portal Application that streamlines student recruitment workflows. The system coordinates interactions between three primary user roles: Placement Cell (Admin), Company Recruiters, and Students.", body_style)],
        [Paragraph("Approach:", bold_body_style), Paragraph("Built with a Flask backend structured via Blueprints for clean route segmentation, SQLite for storage, and SQLAlchemy ORM. The application implements background workers (Celery + Redis) for sending daily automated interview emails, scheduling monthly reports, and generating asynchronous CSV student applications history exports. A high-performance caching layer (Redis) caches endpoints with explicit write-invalidation. The frontend is a Single-Page Application (SPA) designed using Vue.js 3 (CDN), Vue Router 4, Axios, and Bootstrap 5.", body_style)]
    ]
    t_proj = Table(proj_data, colWidths=[90, 430])
    t_proj.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(t_proj)
    story.append(Spacer(1, 6))

    # 3. AI/LLM Declaration
    story.append(Paragraph("3. AI/LLM Declaration", heading_style))
    story.append(Paragraph("I used Antigravity (a Gemini-based agentic assistant) to assist in implementing custom Redis protocol middleware settings, designing SQLAlchemy models, establishing the Celery background task environment, and formatting markdown walkthroughs.", body_style))
    story.append(Paragraph("• The extent of AI/LLM usage is around 10-15%, restricted to codebase structural improvements, bug resolution, and debugging script formulation.", body_style))
    story.append(Paragraph("• All final architecture integration, state machine transition checks, authentication design, and front-end rendering logic were completed manually.", body_style))
    story.append(Spacer(1, 6))

    # 4. Technologies and Frameworks Used
    story.append(Paragraph("4. Technologies and Frameworks Used", heading_style))
    tech_headers = [Paragraph("Technology / Library", table_header_style), Paragraph("Purpose", table_header_style)]
    tech_rows = [
        [Paragraph("Flask", table_body_style), Paragraph("Core backend framework facilitating RESTful API routes and static asset serving.", table_body_style)],
        [Paragraph("SQLAlchemy / SQLite", table_body_style), Paragraph("ORM layer for structuring local SQLite relational schemas with validation checks.", table_body_style)],
        [Paragraph("Flask-JWT-Extended", table_body_style), Paragraph("User authentication and role-based secure session tokens (Admin, Recruiter, Student).", table_body_style)],
        [Paragraph("Flask-Caching / Redis", table_body_style), Paragraph("Dynamic caching of endpoints (e.g. drives, dashboards) with custom X-Cache-Hit headers.", table_body_style)],
        [Paragraph("Celery / Redis", table_body_style), Paragraph("Asynchronous task queues handling worker tasks and cron schedules (Beat).", table_body_style)],
        [Paragraph("Flask-Mail", table_body_style), Paragraph("Automated delivery of system notifications, summary reports, and CSV attachments.", table_body_style)],
        [Paragraph("Vue.js 3 / Vue Router 4", table_body_style), Paragraph("CDN-powered frontend framework for creating reactive SPA pages and client-side routing.", table_body_style)],
        [Paragraph("Bootstrap 5", table_body_style), Paragraph("Responsive grids, progress steps, dynamic modals, and styling.", table_body_style)]
    ]
    t_tech = Table([tech_headers] + tech_rows, colWidths=[140, 380])
    t_tech.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#2B6CB0')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('TOPPADDING', (0,0), (-1,-1), 3),
    ]))
    story.append(t_tech)

    story.append(PageBreak())  # Force transition to Page 2

    # --- PAGE 2 ---
    # 5. Database Schema / ER Diagram
    story.append(Paragraph("5. Database Schema / ER Diagram", heading_style))
    story.append(Paragraph("The system implements a relational schema designed to avoid orphan records and maintain operational status tracking:", body_style))
    
    # Textual Schema Description
    schema_desc = (
        "• <b>User</b>: Credentials and auth configurations. Maps 1:1 to Student and Company profiles.<br/>"
        "• <b>Student / Company</b>: User profiles. Company drives map to Placement Drives (1:N).<br/>"
        "• <b>PlacementDrive</b>: Job details and requirements. Links 1:N to Applications and Placements.<br/>"
        "• <b>Application</b>: Relates Student and PlacementDrive. Tracks states via <i>ApplicationStatusHistory</i> (1:N).<br/>"
        "• <b>Placement</b>: Stores final selection records including LPA and joining date."
    )
    story.append(Paragraph(schema_desc, body_style))
    story.append(Spacer(1, 4))

    # ER Diagram Drawing
    drawing = Drawing(520, 100)
    # Draw Boxes
    drawing.add(Rect(10, 50, 60, 30, fillColor=colors.HexColor('#EBF8FF'), strokeColor=colors.HexColor('#2B6CB0')))
    drawing.add(DString(22, 60, "User (1:1)", fontSize=8, fontName="Helvetica-Bold"))
    
    drawing.add(Rect(110, 70, 75, 25, fillColor=colors.HexColor('#F0FFF4'), strokeColor=colors.HexColor('#2F855A')))
    drawing.add(DString(125, 78, "Student (1:N)", fontSize=8, fontName="Helvetica-Bold"))

    drawing.add(Rect(110, 10, 75, 25, fillColor=colors.HexColor('#FFF5F5'), strokeColor=colors.HexColor('#C53030')))
    drawing.add(DString(125, 18, "Company (1:N)", fontSize=8, fontName="Helvetica-Bold"))

    drawing.add(Rect(220, 10, 90, 25, fillColor=colors.HexColor('#FFF5F5'), strokeColor=colors.HexColor('#C53030')))
    drawing.add(DString(230, 18, "PlacementDrive", fontSize=8, fontName="Helvetica-Bold"))

    drawing.add(Rect(340, 40, 80, 25, fillColor=colors.HexColor('#EDF2F7'), strokeColor=colors.HexColor('#4A5568')))
    drawing.add(DString(355, 48, "Application", fontSize=8, fontName="Helvetica-Bold"))

    drawing.add(Rect(450, 40, 60, 25, fillColor=colors.HexColor('#EBF8FF'), strokeColor=colors.HexColor('#2B6CB0')))
    drawing.add(DString(460, 48, "Placement", fontSize=8, fontName="Helvetica-Bold"))

    # Draw Relationship Lines
    drawing.add(Line(70, 65, 90, 65, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(90, 65, 90, 82, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(90, 82, 110, 82, strokeColor=colors.HexColor('#A0AEC0'))) # User to Student
    
    drawing.add(Line(90, 65, 90, 22, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(90, 22, 110, 22, strokeColor=colors.HexColor('#A0AEC0'))) # User to Company

    drawing.add(Line(185, 22, 220, 22, strokeColor=colors.HexColor('#A0AEC0'))) # Company to Drive

    drawing.add(Line(185, 82, 310, 82, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(310, 82, 310, 52, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(310, 52, 340, 52, strokeColor=colors.HexColor('#A0AEC0'))) # Student to Application

    drawing.add(Line(310, 22, 325, 22, strokeColor=colors.HexColor('#A0AEC0')))
    drawing.add(Line(325, 22, 325, 52, strokeColor=colors.HexColor('#A0AEC0'))) # Drive to Application

    drawing.add(Line(420, 52, 450, 52, strokeColor=colors.HexColor('#A0AEC0'))) # Application to Placement

    story.append(drawing)
    story.append(Spacer(1, 4))

    # 6. API Resource Endpoints
    story.append(Paragraph("6. API Resource Endpoints", heading_style))
    api_headers = [Paragraph("Endpoint", table_header_style), Paragraph("Method", table_header_style), Paragraph("Description", table_header_style)]
    api_rows = [
        [Paragraph("/api/auth/register", table_body_style), Paragraph("POST", table_body_style), Paragraph("Registers a new Student or Company account.", table_body_style)],
        [Paragraph("/api/auth/login", table_body_style), Paragraph("POST", table_body_style), Paragraph("Authenticates credentials and returns a secure JWT access token.", table_body_style)],
        [Paragraph("/api/admin/companies", table_body_style), Paragraph("GET / PUT", table_body_style), Paragraph("Lists all company profiles and handles approvals or blacklist operations.", table_body_style)],
        [Paragraph("/api/company/drives", table_body_style), Paragraph("GET / POST", table_body_style), Paragraph("Retrieves or registers new placement drives for a company.", table_body_style)],
        [Paragraph("/api/company/applications", table_body_style), Paragraph("GET / PUT", table_body_style), Paragraph("Manages applicant profiles and drives status state machine progression.", table_body_style)],
        [Paragraph("/api/student/drives", table_body_style), Paragraph("GET", table_body_style), Paragraph("Lists active and approved drives eligible for the student.", table_body_style)],
        [Paragraph("/api/student/apply", table_body_style), Paragraph("POST", table_body_style), Paragraph("Submits student application for an eligible drive.", table_body_style)],
        [Paragraph("/api/student/export", table_body_style), Paragraph("POST", table_body_style), Paragraph("Triggers async export task sending history CSV via email.", table_body_style)]
    ]
    t_api = Table([api_headers] + api_rows, colWidths=[130, 50, 340])
    t_api.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#2B6CB0')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('TOPPADDING', (0,0), (-1,-1), 2),
    ]))
    story.append(t_api)
    story.append(Spacer(1, 4))
    story.append(Paragraph("<i>Note: YAML API definition is included as api.yaml in the project directory.</i>", table_body_style))
    story.append(Spacer(1, 4))

    # 7. Architecture and Features
    story.append(Paragraph("7. Architecture and Features", heading_style))
    arch_desc = (
        "<b>Architecture Overview:</b> The codebase maintains a modular MVC structure. The entry point <code>app.py</code> "
        "registers blueprints from the <code>routes/</code> folder. Models are centralized in <code>models.py</code>, while "
        "background tasks are separated in the <code>tasks/</code> subdirectory, running via <code>celery_worker.py</code>.<br/>"
        "<b>Key Features:</b> Role-based authorization, application state flow enforcement with historic logs, "
        "automatic placement record creation, scheduled morning interview alerts (Celery Beat), scheduled monthly summary "
        "reports to admin, background CSV student history generator with email delivery, and write-invalidation endpoint caching via Redis."
    )
    story.append(Paragraph(arch_desc, body_style))
    story.append(Spacer(1, 4))

    # 8. Video Presentation
    story.append(Paragraph("8. Video Presentation", heading_style))
    video_style = ParagraphStyle('VideoLink', parent=body_style, textColor=colors.HexColor('#3182CE'), fontName='Helvetica-Bold')
    story.append(Paragraph("Google Drive Presentation Link:", bold_body_style))
    story.append(Paragraph("__________________________________________________________________", video_style))
    story.append(Paragraph("<i>(Please write or paste your viewable video Google Drive link in the space above)</i>", table_body_style))

    doc.build(story)
    print("Report PDF generated successfully.")

if __name__ == '__main__':
    create_report_pdf()
