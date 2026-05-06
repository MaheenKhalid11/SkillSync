import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'change-this-in-production')

    # MSSQL connection string
    # Format: mssql+pyodbc://user:pass@server/database?driver=ODBC+Driver+18+for+SQL+Server
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
        'connect_args': {
            'TrustServerCertificate': 'yes',
        },
    }

    JWT_SECRET        = os.environ.get('JWT_SECRET', 'change-this-jwt-secret')
    JWT_EXPIRES_DAYS  = int(os.environ.get('JWT_EXPIRES_DAYS', 7))

    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:5000').split(',')

    # Cloudinary (optional photo upload)
    CLOUDINARY_CLOUD_NAME = os.environ.get('CLOUDINARY_CLOUD_NAME', '')
    CLOUDINARY_API_KEY    = os.environ.get('CLOUDINARY_API_KEY', '')
    CLOUDINARY_API_SECRET = os.environ.get('CLOUDINARY_API_SECRET', '')

    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB upload limit
