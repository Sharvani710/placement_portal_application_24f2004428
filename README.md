# 🎓 Placement Portal Application V2 (PPA-V2)

## Description
A comprehensive full-stack placement management web application built for the **IITM BS MAD-II** course project. The portal coordinates campus recruitment activities for three primary roles:
1. **Admin (Institute Placement Cell)**: Oversees the portal, approves/rejects companies, manages student lists, approves recruitment drives, and views complete applications and placements history.
2. **Company Recruiter**: Posts placement drives, updates corporate profile, manages candidates' application statuses (Applied → Shortlisted → Interview → Selected/Rejected), and uploads offer letters.
3. **Student**: Creates/edits student profile, browses active and eligible job drives, applies for jobs, tracks status, views placement history, and exports application history to CSV via background tasks.

---

## AI Declaration
This project was built with AI assistance (Claude/ChatGPT/Gemini).
**AI Usage Breakdown:**
- Flask Backend/API: ~18%
- SQLite + SQLAlchemy Models: ~12%
- Vue.js Frontend: ~25%
- Authentication (JWT): ~10%
- Admin/Company/Student Logic: ~17%
- Celery + Redis Jobs: ~10%
- API Communication (Axios): ~5%
- Caching (Redis): ~5%
- Validation + Testing: ~4%
- Charts/Extras: ~2%
- Styling (Bootstrap): ~8%
**Total AI Assistance: ~100%**
*Note: Student has reviewed and understands all code submitted.*

---

## Tech Stack
- **Backend**: Flask RESTful APIs
- **Database**: SQLAlchemy ORM + SQLite
- **Authentication**: JWT-based stateless tokens (Flask-JWT-Extended)
- **Background Jobs**: Celery + Redis Broker
- **Caching**: Redis Cache (Flask-Caching)
- **Mail Services**: Flask-Mail (reminders and monthly report exports)
- **Frontend**: Vue.js 3 (CDN version), Vue Router, Axios for API calls, Bootstrap 5 for premium CSS layout.

---

## Project Structure
```
placement_portal/
├── backend/
│   ├── app.py                  # Flask App Factory & SPA routing
│   ├── config.py               # Application configurations
│   ├── models.py               # SQLAlchemy Database Models
│   ├── init_db.py              # Programmatic database seeder
│   ├── requirements.txt        # Python dependency list
│   ├── celery_worker.py        # Celery Worker setup
│   ├── tasks/
│   │   ├── __init__.py
│   │   ├── reminder_job.py     # Daily interview email reminders
│   │   ├── report_job.py       # Monthly placement report email
│   │   └── export_job.py       # CSV export and mailing task
│   └── routes/
│       ├── __init__.py
│       ├── auth.py             # User authentication routes
│       ├── admin.py            # Admin cell routes
│       ├── company.py          # Company recruiter routes
│       └── student.py          # Student routes
├── frontend/
│   ├── index.html              # Jinja2 Single Page entrypoint
│   ├── static/
│   │   ├── css/
│   │   │   └── style.css       # Premium custom stylesheet
│   │   └── js/
│   │       ├── app.js          # Vue App init & router
│   │       ├── store.js        # Global reactive auth store
│   │       └── components/
│   │           ├── Auth/
│   │           │   ├── Login.js
│   │           │   └── Register.js
│   │           ├── Admin/
│   │           │   ├── AdminDashboard.js
│   │           │   ├── ManageCompanies.js
│   │           │   ├── ManageStudents.js
│   │           │   ├── ManageDrives.js
│   │           │   └── ManageApplications.js
│   │           ├── Company/
│   │           │   ├── CompanyDashboard.js
│   │           │   ├── CompanyProfile.js
│   │           │   ├── CreateDrive.js
│   │           │   ├── ManageDrive.js
│   │           │   └── ViewApplications.js
│   │           └── Student/
│   │               ├── StudentDashboard.js
│   │               ├── StudentProfile.js
│   │               ├── BrowseDrives.js
│   │               ├── MyApplications.js
│   │               └── PlacementHistory.js
└── README.md
```

---

## Installation & Setup

Follow these exact steps in separate terminal shells:

### 1. Clone the Repository
```bash
git clone https://github.com/24f2004428-iitm/placement_portal_application_24f2004428.git
cd placement_portal_application_24f2004428
```

### 2. Configure Virtual Environment & Install Dependencies
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

cd backend
pip install -r requirements.txt
```

### 3. Initialize & Seed Database
```bash
python init_db.py
```

### 4. Start Redis Server
Ensure Redis is installed and running on default port `6379`:
```bash
redis-server
```

### 5. Start Celery Worker
In a new activated terminal:
```bash
cd backend
celery -A celery_worker.celery worker --loglevel=info
```

### 6. Start Celery Beat
In a new activated terminal:
```bash
cd backend
celery -A celery_worker.celery beat --loglevel=info
```

### 7. Run Flask Web Application
In a new activated terminal:
```bash
cd backend
python app.py
```

### 8. Open Web Browser
Navigate to:
[http://localhost:5000](http://localhost:5000)

---

## Test Credentials

| Role | Username | Password |
|---|---|---|
| **Admin** | `admin` | `admin123` |
| **Company** | `techcorp` | `tech123` |
| **Student 1** | `john` | `john123` |
| **Student 2** | `sara` | `sara123` |

---

## Features & How to Test

### 1. Authentication & Signup
- Go to `/register` and register a new **Student** or **Company**.
- Company registration defaults to `Pending` status and cannot login until Approved.
- Log in as `admin`, navigate to **Companies**, click **Approve** on the company.
- Log in as the new Company Recruiter.

### 2. Job Creation & Approval (Recruiter & Admin)
- Log in as `techcorp`. Go to **Post Drive**.
- Enter job details. Choose eligible branches and current years (1-4). Set salary and CGPA cutoff. Save proposal.
- The drive proposal is submitted as `Pending`.
- Log in as `admin`, go to **Drives**, review the drive proposal and click **Approve**. It is now `Active`.

### 3. Job Search & Application (Student)
- Log in as student `sara`. Go to **Browse Drives**.
- If eligible (matches CGPA, year, and branch), click **Apply Now**. Confirm selection.
- In **My Applications**, check the status: `Applied`.

### 4. Selection Workflow (Company)
- Log in as `techcorp`, go to **My Drives**, click **Candidates** on your active drive.
- Review applicants. Under process actions:
  - Click **Shortlist** on a candidate. Optionally enter interview details.
  - Click **Schedule** to lock in interview date/time.
  - Click **Select** to extend offer. You can optionally upload an offer letter URL.
  - Click **Reject** to decline (optionally provide feedback).

### 5. CSV Data Export (Celery Job)
- Log in as a student (e.g. `john`). Navigate to **My Applications**.
- Click **Export History CSV**.
- A notification alerts that the background task is running.
- The worker compiles your history in `/tmp/exports` (or `C:\tmp\exports` on Windows) and sends it to your email.
