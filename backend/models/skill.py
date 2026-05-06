from datetime import datetime, timezone
from backend.db import db

class Skill(db.Model):
    __tablename__ = 'skills'

    id         = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {'id': self.id, 'name': self.name}


class ProfileSkill(db.Model):
    __tablename__ = 'profile_skills'

    profile_id = db.Column(db.Integer, db.ForeignKey('profiles.id', ondelete='CASCADE'), primary_key=True)
    skill_id   = db.Column(db.Integer, db.ForeignKey('skills.id',   ondelete='CASCADE'), primary_key=True)
