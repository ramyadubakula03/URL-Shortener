"""URL Shortener API Routes"""
from flask import Blueprint, request, jsonify, redirect, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from core.models import db, ShortURL
from core.shortener import create_short_url, resolve_url, get_analytics

urls_bp = Blueprint("urls", __name__)


@urls_bp.route("/shorten", methods=["POST"])
def shorten():
    """Shorten a URL — works for guests and logged-in users."""
    d = request.json
    original_url  = d.get("original_url", "").strip()
    custom_alias  = d.get("custom_alias", "").strip() or None
    title         = d.get("title", "").strip() or None
    expires_at    = None

    if not original_url:
        return jsonify({"error": "URL is required"}), 400

    # Optional auth
    user_id = None
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        if identity:
            user_id = int(identity)
    except Exception:
        pass

    try:
        url = create_short_url(original_url, user_id=user_id,
                               custom_alias=custom_alias, title=title)
        base = request.host_url.rstrip("/")
        return jsonify(url.to_dict(base)), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@urls_bp.route("/my-urls", methods=["GET"])
@jwt_required()
def my_urls():
    """Get all URLs created by the logged-in user."""
    user_id = int(get_jwt_identity())
    urls    = ShortURL.query.filter_by(user_id=user_id).order_by(ShortURL.created_at.desc()).all()
    base    = request.host_url.rstrip("/")
    return jsonify([u.to_dict(base) for u in urls])


@urls_bp.route("/<int:url_id>", methods=["DELETE"])
@jwt_required()
def delete_url(url_id):
    """Delete a URL."""
    user_id = int(get_jwt_identity())
    url     = ShortURL.query.filter_by(id=url_id, user_id=user_id).first()
    if not url:
        return jsonify({"error": "Not found"}), 404
    db.session.delete(url)
    db.session.commit()
    return jsonify({"success": True})


@urls_bp.route("/<int:url_id>/toggle", methods=["PUT"])
@jwt_required()
def toggle_url(url_id):
    """Enable or disable a URL."""
    user_id = int(get_jwt_identity())
    url     = ShortURL.query.filter_by(id=url_id, user_id=user_id).first()
    if not url:
        return jsonify({"error": "Not found"}), 404
    url.is_active = not url.is_active
    db.session.commit()
    base = request.host_url.rstrip("/")
    return jsonify(url.to_dict(base))


@urls_bp.route("/<int:url_id>/analytics", methods=["GET"])
@jwt_required()
def analytics(url_id):
    """Get click analytics for a URL."""
    user_id = int(get_jwt_identity())
    url     = ShortURL.query.filter_by(id=url_id, user_id=user_id).first()
    if not url:
        return jsonify({"error": "Not found"}), 404
    return jsonify(get_analytics(url_id))


@urls_bp.route("/stats", methods=["GET"])
@jwt_required()
def stats():
    """Dashboard stats for logged-in user."""
    user_id   = int(get_jwt_identity())
    urls      = ShortURL.query.filter_by(user_id=user_id).all()
    total     = len(urls)
    clicks    = sum(u.clicks for u in urls)
    active    = sum(1 for u in urls if u.is_active)
    top_url   = max(urls, key=lambda u: u.clicks, default=None)
    return jsonify({
        "total_urls":   total,
        "total_clicks": clicks,
        "active_urls":  active,
        "top_url":      top_url.to_dict(request.host_url.rstrip("/")) if top_url else None,
    })
