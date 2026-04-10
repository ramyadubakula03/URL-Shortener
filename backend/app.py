"""
URL Shortener — Flask Backend
Run: python app.py → http://localhost:5006
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, redirect, jsonify, send_from_directory
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from core.models import db
from core.shortener import resolve_url
from api.auth import auth_bp
from api.urls import urls_bp


def create_app():
    app = Flask(__name__, static_folder="static", static_url_path="")
    BASE_DIR = os.path.dirname(__file__)

    app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get(
        "DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'data', 'urlshortener.db')}")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET", "urlshortener-secret-key")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = False

    db.init_app(app)
    JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(urls_bp, url_prefix="/api/urls")

    @app.route("/api/health")
    def health():
        return {"status": "ok", "app": "URL Shortener"}

    # ── Short URL redirect ────────────────────────────────────────────────────
    @app.route("/<short_code>")
    def redirect_url(short_code):
        # Skip static files and API routes
        if short_code in ("api", "static", "favicon.ico"):
            return jsonify({"error": "Not found"}), 404
        url = resolve_url(short_code, request_obj=_get_request())
        if url:
            return redirect(url.original_url, code=302)
        return jsonify({"error": "URL not found or expired"}), 404

    @app.route("/", defaults={"path": ""})
    @app.route("/app/<path:path>")
    def serve(path):
        sf = app.static_folder
        if sf and path and os.path.exists(os.path.join(sf, path)):
            return send_from_directory(sf, path)
        if sf and os.path.exists(os.path.join(sf, "index.html")):
            return send_from_directory(sf, "index.html")
        return {"message": "URL Shortener API running."}, 200

    with app.app_context():
        os.makedirs(os.path.join(BASE_DIR, "data"), exist_ok=True)
        db.create_all()
        print("[DB] Tables created")

    return app


def _get_request():
    from flask import request
    return request


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5006))
    print(f"\n🔗 URL Shortener running at http://localhost:{port}\n")
    app.run(host="0.0.0.0", port=port, debug=False)
