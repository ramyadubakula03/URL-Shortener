"""
URL Shortener — Database Models
"""
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"
    id         = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    urls       = db.relationship("ShortURL", backref="user", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}


class ShortURL(db.Model):
    __tablename__ = "short_urls"
    id           = db.Column(db.Integer, primary_key=True)
    user_id      = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    original_url = db.Column(db.Text, nullable=False)
    short_code   = db.Column(db.String(20), unique=True, nullable=False)
    custom_alias = db.Column(db.String(50), nullable=True)
    title        = db.Column(db.String(200), nullable=True)
    clicks       = db.Column(db.Integer, default=0)
    is_active    = db.Column(db.Boolean, default=True)
    expires_at   = db.Column(db.DateTime, nullable=True)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    click_logs   = db.relationship("ClickLog", backref="url", lazy=True, cascade="all, delete-orphan")

    def to_dict(self, base_url=""):
        return {
            "id":           self.id,
            "original_url": self.original_url,
            "short_code":   self.short_code,
            "short_url":    f"{base_url}/{self.short_code}",
            "custom_alias": self.custom_alias,
            "title":        self.title,
            "clicks":       self.clicks,
            "is_active":    self.is_active,
            "expires_at":   self.expires_at.isoformat() if self.expires_at else None,
            "created_at":   self.created_at.isoformat(),
        }


class ClickLog(db.Model):
    __tablename__ = "click_logs"
    id         = db.Column(db.Integer, primary_key=True)
    url_id     = db.Column(db.Integer, db.ForeignKey("short_urls.id"), nullable=False)
    ip_address = db.Column(db.String(50))
    user_agent = db.Column(db.String(300))
    referrer   = db.Column(db.String(300))
    country    = db.Column(db.String(100))
    device     = db.Column(db.String(50))
    clicked_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "ip_address": self.ip_address,
            "device":     self.device,
            "referrer":   self.referrer,
            "country":    self.country,
            "clicked_at": self.clicked_at.isoformat(),
        }
