from flask import Blueprint, request, jsonify, make_response
from backend.db import db
from backend.models.user import User
from backend.auth_utils import create_token, get_current_user_id

auth_bp = Blueprint('auth', __name__)


@auth_bp.post('/register')
def register():
    data = request.get_json(silent=True) or {}
    email    = (data.get('email') or '').strip().lower()
    password = (data.get('password') or '').strip()

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with this email already exists'}), 409

    user = User(email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token    = create_token(user.id, user.email)
    response = make_response(jsonify({'user': user.to_dict()}), 201)
    _set_cookie(response, token)
    return response


@auth_bp.post('/login')
def login():
    data = request.get_json(silent=True) or {}
    email    = (data.get('email') or '').strip().lower()
    password = (data.get('password') or '').strip()

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    user = User.query.filter_by(email=email, is_active=True).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid credentials'}), 401

    token    = create_token(user.id, user.email)
    response = make_response(jsonify({'user': user.to_dict()}))
    _set_cookie(response, token)
    return response


@auth_bp.post('/logout')
def logout():
    response = make_response(jsonify({'success': True}))
    response.delete_cookie('ss_token', path='/')
    return response


@auth_bp.get('/me')
def me():
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({'user': user.to_dict()})


def _set_cookie(response, token: str):
    from flask import current_app
    response.set_cookie(
        'ss_token',
        token,
        max_age=7 * 24 * 60 * 60,
        httponly=True,
        secure=not current_app.debug,
        samesite='Lax',
        path='/',
    )
