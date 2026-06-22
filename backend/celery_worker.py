import os
from app import create_app
from celery import Celery
from celery.schedules import crontab

flask_app = create_app()

def make_celery(app):
    celery_instance = Celery(
        app.import_name,
        backend=app.config['CELERY_RESULT_BACKEND'],
        broker=app.config['CELERY_BROKER_URL']
    )
    
    # Map CELERY_ prefix keys to lowercase format without prefix for Celery 5.x
    celery_config = {}
    for key, value in app.config.items():
        if key.startswith('CELERY_'):
            celery_key = key.replace('CELERY_', '').lower()
            celery_config[celery_key] = value
            
    celery_instance.conf.update(celery_config)

    class ContextTask(celery_instance.Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)

    celery_instance.Task = ContextTask
    return celery_instance

celery = make_celery(flask_app)

# Import tasks to ensure they register
# Import using absolute module paths as configured in Celery beat task names
import tasks.reminder_job
import tasks.report_job
import tasks.export_job

# Configure Beat schedule
celery.conf.beat_schedule = {
    'interview_reminder': {
        'task': 'tasks.reminder_job.send_interview_reminders',
        'schedule': crontab(hour=8, minute=0),
    },
    'monthly_report': {
        'task': 'tasks.report_job.generate_monthly_report',
        'schedule': crontab(day_of_month=1, hour=9, minute=0),
    },
}

celery.conf.timezone = 'UTC'
