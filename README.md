# 🎓 Placement Portal Application V2

## Description
A full-stack placement management web application built for IITM BS MAD-II project using Flask + VueJS. Manages campus recruitment for Admin (Institute), Companies, and Students.

## Tech Stack
- Backend: Flask, SQLAlchemy, SQLite, JWT
- Frontend: Vue.js 3 (CDN), Bootstrap 5, Axios
- Jobs: Celery, Redis
- Caching: Redis

## Roles
- Admin: Manages companies, students, drives
- Company: Posts drives, manages applications
- Student: Applies for drives, tracks status

## Installation
```bash
# Clone repo
git clone https://github.com/24f2004428-iitm/placement_portal_application_24f2004428.git
cd placement_portal_application_24f2004428

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Initialize database
python init_db.py

# Start Redis (separate terminal)
redis-server

# Start Celery worker (separate terminal)
celery -A celery_worker.celery worker --loglevel=info

# Start Celery Beat (separate terminal)
celery -A celery_worker.celery beat --loglevel=info

# Start Flask app
python app.py

# Open browser
http://localhost:5000
```

## Test Credentials
- **Admin**: admin / admin123
- **Company**: techcorp / tech123
- **Student 1**: john / john123
- **Student 2**: sara / sara123

## AI Declaration
This project was built with AI assistance (Claude/ChatGPT).
AI Usage Breakdown:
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
Total AI Assistance: ~100%
Note: Student has reviewed and understands all code submitted.
