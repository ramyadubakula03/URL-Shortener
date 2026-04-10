"""
URL Shortener Core Logic
- Short code generation
- URL validation
- Click analytics
"""
import string
import random
import re
from datetime import datetime
from core.models import db, ShortURL, ClickLog

ALPHABET = string.ascii_letters + string.digits  # a-z A-Z 0-9


def generate_short_code(length=6):
    """Generate a unique random short code."""
    while True:
        code = "".join(random.choices(ALPHABET, k=length))
        if not ShortURL.query.filter_by(short_code=code).first():
            return code


def is_valid_url(url: str) -> bool:
    """Basic URL validation."""
    pattern = re.compile(
        r'^(https?://)'
        r'([a-zA-Z0-9.-]+)'
        r'(\.[a-zA-Z]{2,})'
        r'(:\d+)?'
        r'(/[^\s]*)?$'
    )
    return bool(pattern.match(url))


def create_short_url(original_url, user_id=None, custom_alias=None, title=None, expires_at=None):
    """Create a new short URL entry."""
    if not is_valid_url(original_url):
        raise ValueError("Invalid URL. Must start with http:// or https://")

    # Custom alias check
    if custom_alias:
        if ShortURL.query.filter_by(short_code=custom_alias).first():
            raise ValueError(f"Alias '{custom_alias}' is already taken")
        short_code = custom_alias
    else:
        short_code = generate_short_code()

    url = ShortURL(
        original_url=original_url,
        short_code=short_code,
        custom_alias=custom_alias,
        title=title or "",
        user_id=user_id,
        expires_at=expires_at,
    )
    db.session.add(url)
    db.session.commit()
    return url


def resolve_url(short_code, request_obj):
    """Resolve short code → original URL and log click."""
    url = ShortURL.query.filter_by(short_code=short_code, is_active=True).first()
    if not url:
        return None

    # Check expiry
    if url.expires_at and datetime.utcnow() > url.expires_at:
        return None

    # Detect device
    ua = request_obj.headers.get("User-Agent", "")
    if "Mobile" in ua or "Android" in ua:
        device = "Mobile"
    elif "Tablet" in ua or "iPad" in ua:
        device = "Tablet"
    else:
        device = "Desktop"

    # Log the click
    log = ClickLog(
        url_id=url.id,
        ip_address=request_obj.remote_addr,
        user_agent=ua[:300],
        referrer=request_obj.referrer or "Direct",
        device=device,
        country="Unknown",
    )
    db.session.add(log)
    url.clicks += 1
    db.session.commit()
    return url


def get_analytics(url_id):
    """Get click analytics for a URL."""
    logs = ClickLog.query.filter_by(url_id=url_id).all()

    device_counts = {}
    referrer_counts = {}
    daily_clicks = {}

    for log in logs:
        # Device
        device_counts[log.device] = device_counts.get(log.device, 0) + 1
        # Referrer
        ref = log.referrer or "Direct"
        referrer_counts[ref] = referrer_counts.get(ref, 0) + 1
        # Daily
        day = log.clicked_at.strftime("%Y-%m-%d")
        daily_clicks[day] = daily_clicks.get(day, 0) + 1

    return {
        "total_clicks":    len(logs),
        "devices":         [{"name": k, "count": v} for k, v in device_counts.items()],
        "referrers":       [{"name": k, "count": v} for k, v in sorted(referrer_counts.items(), key=lambda x: -x[1])[:5]],
        "daily_clicks":    [{"date": k, "count": v} for k, v in sorted(daily_clicks.items())[-14:]],
        "recent_clicks":   [l.to_dict() for l in logs[-10:][::-1]],
    }
