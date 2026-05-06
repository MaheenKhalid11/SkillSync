from flask import Blueprint, jsonify
from backend.db import db
from backend.models.skill import Skill, ProfileSkill
from sqlalchemy import func

skills_bp = Blueprint('skills', __name__)


@skills_bp.get('')
def list_skills():
    rows = (
        db.session.query(Skill.name, func.count(ProfileSkill.profile_id).label('count'))
        .outerjoin(ProfileSkill, ProfileSkill.skill_id == Skill.id)
        .group_by(Skill.id, Skill.name)
        .order_by(func.count(ProfileSkill.profile_id).desc(), Skill.name)
        .all()
    )
    return jsonify({'skills': [{'name': r.name, 'count': r.count} for r in rows]})
