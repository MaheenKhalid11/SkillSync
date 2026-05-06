from flask import Flask
from flask_cors import CORS
from backend.config import Config
from backend.db import init_db
from backend.routes.auth import auth_bp
from backend.routes.profiles import profiles_bp
from backend.routes.skills import skills_bp

def create_app():
    app = Flask(
        __name__,
        static_folder='frontend',
        static_url_path='',
    )
    app.config.from_object(Config)

    CORS(app, supports_credentials=True, origins=app.config['CORS_ORIGINS'])

    init_db(app)

    app.register_blueprint(auth_bp,     url_prefix='/api/auth')
    app.register_blueprint(profiles_bp, url_prefix='/api/profiles')
    app.register_blueprint(skills_bp,   url_prefix='/api/skills')

    # Serve frontend for all non-API routes (SPA-style catch-all)
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        from flask import send_from_directory
        import os
        file_path = os.path.join(app.static_folder, path)
        if path and os.path.exists(file_path):
            return send_from_directory(app.static_folder, path)
        return send_from_directory(app.static_folder, 'index.html')

    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
