from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

def init_db(app):
    db.init_app(app)
    with app.app_context():
        # Tables are created via SQL scripts — do not call db.create_all()
        # This just validates the connection on startup
        try:
            db.engine.connect()
        except Exception as e:
            app.logger.error(f'Database connection failed: {e}')
            raise
