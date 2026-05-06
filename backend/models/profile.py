from datetime import datetime, timezone
import re
from backend.db import db
from backend.models.skill import Skill, ProfileSkill

class Profile(db.Model):
    __tablename__ = 'profiles'

    id                      = db.Column(db.Integer, primary_key=True)
    user_id                 = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    slug                    = db.Column(db.String(300), unique=True, nullable=False)
    full_name               = db.Column(db.String(100), nullable=False)
    email                   = db.Column(db.String(255), nullable=False)
    university              = db.Column(db.String(150))
    bio                     = db.Column(db.String(600))
    city                    = db.Column(db.String(100))
    linkedin                = db.Column(db.String(300))
    photo_url               = db.Column(db.String(500))
    available_for_mentoring = db.Column(db.Boolean, default=False, nullable=False)
    created_at              = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at              = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                                        onupdate=lambda: datetime.now(timezone.utc))

    user          = db.relationship('User', back_populates='profile')
    profile_skills = db.relationship('ProfileSkill', cascade='all, delete-orphan',
                                     foreign_keys=[ProfileSkill.profile_id])

    @staticmethod
    def make_slug(full_name: str, user_id: int) -> str:
        base = re.sub(r'[^a-z0-9\s]', '', full_name.lower())
        base = re.sub(r'\s+', '-', base.strip())
        return f'{base}-u{user_id}'

    def get_skills(self):
        return (
            db.session.query(Skill.name)
            .join(ProfileSkill, ProfileSkill.skill_id == Skill.id)
            .filter(ProfileSkill.profile_id == self.id)
            .order_by(Skill.name)
            .all()
        )

    def set_skills(self, skill_names: list):
        ProfileSkill.query.filter_by(profile_id=self.id).delete()
        for name in skill_names:
            name = name.strip()
            if not name:
                continue
            skill = Skill.query.filter_by(name=name).first()
            if not skill:
                skill = Skill(name=name)
                db.session.add(skill)
                db.session.flush()
            db.session.add(ProfileSkill(profile_id=self.id, skill_id=skill.id))

    def to_dict(self, include_skills=True):
        data = {
            'id':                      self.id,
            'user_id':                 self.user_id,
            'slug':                    self.slug,
            'full_name':               self.full_name,
            'email':                   self.email,
            'university':              self.university,
            'bio':                     self.bio,
            'city':                    self.city,
            'linkedin':                self.linkedin,
            'photo_url':               self.photo_url,
            'available_for_mentoring': self.available_for_mentoring,
            'created_at':              self.created_at.isoformat(),
        }
        if include_skills:
            data['skills'] = [row[0] for row in self.get_skills()]
        return data
