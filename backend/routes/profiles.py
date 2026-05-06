from flask import Blueprint, request, jsonify
from sqlalchemy import or_, func
from backend.db import db
from backend.models.profile import Profile
from backend.models.skill import Skill, ProfileSkill
from backend.models.user import User
from backend.auth_utils import login_required, get_current_user_id

profiles_bp = Blueprint('profiles', __name__)

ALLOWED_FIELDS = [
    'full_name', 'email', 'university', 'bio',
    'city', 'linkedin', 'photo_url', 'available_for_mentoring',
]


@profiles_bp.get('')
def list_profiles():
    search    = request.args.get('search', '').strip()
    skill     = request.args.get('skill', '').strip()
    city      = request.args.get('city', '').strip()
    mentoring = request.args.get('mentoring', '').lower() == 'true'
    page      = max(int(request.args.get('page', 1)), 1)
    limit     = min(int(request.args.get('limit', 12)), 50)

    query = Profile.query

    if search:
        pattern = f'%{search}%'
        query = query.filter(
            or_(
                Profile.full_name.ilike(pattern),
                Profile.bio.ilike(pattern),
                Profile.university.ilike(pattern),
                Profile.city.ilike(pattern),
            )
        )

    if skill:
        query = query.join(ProfileSkill, ProfileSkill.profile_id == Profile.id)\
                     .join(Skill, Skill.id == ProfileSkill.skill_id)\
                     .filter(Skill.name.ilike(f'%{skill}%'))

    if city:
        query = query.filter(Profile.city.ilike(f'%{city}%'))

    if mentoring:
        query = query.filter(Profile.available_for_mentoring == True)

    total   = query.count()
    profiles = query.order_by(Profile.created_at.desc())\
                    .offset((page - 1) * limit)\
                    .limit(limit)\
                    .all()

    return jsonify({
        'profiles': [p.to_dict() for p in profiles],
        'pagination': {
            'total':       total,
            'page':        page,
            'limit':       limit,
            'total_pages': -(-total // limit),  # ceiling division
        },
    })


@profiles_bp.get('/me')
@login_required
def my_profile():
    user_id = get_current_user_id()
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'error': 'No profile found'}), 404
    return jsonify({'profile': profile.to_dict()})


@profiles_bp.post('')
@login_required
def create_profile():
    user_id = get_current_user_id()

    if Profile.query.filter_by(user_id=user_id).first():
        return jsonify({'error': 'Profile already exists. Use PUT to update.'}), 409

    data      = request.get_json(silent=True) or {}
    full_name = (data.get('full_name') or '').strip()
    email     = (data.get('email') or '').strip()

    if not full_name or not email:
        return jsonify({'error': 'full_name and email are required'}), 400

    profile = Profile(
        user_id                 = user_id,
        slug                    = Profile.make_slug(full_name, user_id),
        full_name               = full_name,
        email                   = email,
        university              = (data.get('university') or '').strip() or None,
        bio                     = (data.get('bio') or '').strip() or None,
        city                    = (data.get('city') or '').strip() or None,
        linkedin                = (data.get('linkedin') or '').strip() or None,
        photo_url               = data.get('photo_url') or None,
        available_for_mentoring = bool(data.get('available_for_mentoring', False)),
    )
    db.session.add(profile)
    db.session.flush()

    skills = data.get('skills', [])
    if isinstance(skills, list):
        profile.set_skills(skills)

    User.query.filter_by(id=user_id).update({'has_profile': True})
    db.session.commit()

    return jsonify({'profile': profile.to_dict()}), 201


@profiles_bp.put('/<int:profile_id>')
@login_required
def update_profile(profile_id):
    user_id = get_current_user_id()
    profile = Profile.query.get_or_404(profile_id)

    if profile.user_id != user_id:
        return jsonify({'error': 'Forbidden'}), 403

    data = request.get_json(silent=True) or {}

    for field in ALLOWED_FIELDS:
        if field in data:
            setattr(profile, field, data[field])

    if 'full_name' in data:
        profile.slug = Profile.make_slug(data['full_name'], user_id)

    if 'skills' in data and isinstance(data['skills'], list):
        profile.set_skills(data['skills'])

    db.session.commit()
    return jsonify({'profile': profile.to_dict()})


@profiles_bp.delete('/<int:profile_id>')
@login_required
def delete_profile(profile_id):
    user_id = get_current_user_id()
    profile = Profile.query.get_or_404(profile_id)

    if profile.user_id != user_id:
        return jsonify({'error': 'Forbidden'}), 403

    db.session.delete(profile)
    User.query.filter_by(id=user_id).update({'has_profile': False})
    db.session.commit()
    return jsonify({'success': True})


@profiles_bp.get('/<slug>')
def get_profile(slug):
    profile = Profile.query.filter_by(slug=slug).first()
    if not profile:
        # fallback: try numeric id
        try:
            profile = Profile.query.get(int(slug))
        except (ValueError, TypeError):
            pass

    if not profile:
        return jsonify({'error': 'Profile not found'}), 404

    return jsonify({'profile': profile.to_dict()})
