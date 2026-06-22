import os
from datetime import timedelta

try:
    import redis
    orig_pool_init = redis.ConnectionPool.__init__
    def _new_pool_init(self, *args, **kwargs):
        if kwargs.get('protocol') is None:
            kwargs['protocol'] = 2
        orig_pool_init(self, *args, **kwargs)
    redis.ConnectionPool.__init__ = _new_pool_init
except ImportError:
    pass

class Config:
    SECRET_KEY = 'ppa_secret_key_2025'
    SQLALCHEMY_DATABASE_URI = 'sqlite:///ppa.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = 'ppa_jwt_secret_2025'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    CELERY_BROKER_URL = 'redis://localhost:6379/0'
    CELERY_RESULT_BACKEND = 'redis://localhost:6379/0'
    CACHE_TYPE = 'redis'
    CACHE_REDIS_URL = 'redis://localhost:6379/1'
    CACHE_DEFAULT_TIMEOUT = 300
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = 'your-email@gmail.com'
    MAIL_PASSWORD = 'your-app-password'
    ADMIN_EMAIL = 'admin@placementportal.com'
    DEBUG = True
