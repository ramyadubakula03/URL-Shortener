"""Auth API"""
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from core.models import db, User

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    d = request.json
    if not d.get("name") or not d.get("email") or not d.get("password"):
        return jsonify({"error": "All fields required"}), 400
    if len(d["password"]) < 6:
        return jsonify({"error": "Password must be 6+ characters"}), 400
    if User.query.filter_by(email=d["email"].lower()).first():
        return jsonify({"error": "Email already registered"}), 409
    user = User(name=d["name"], email=d["email"].lower(),
                password=generate_password_hash(d["password"]))
    db.session.add(user); db.session.commit()
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    d = request.json
    user = User.query.filter_by(email=d.get("email", "").lower()).first()
    if not user or not check_password_hash(user.password, d.get("password", "")):
        return jsonify({"error": "Invalid credentials"}), 401
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()})

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    return jsonify(user.to_dict()) if user else (jsonify({"error": "Not found"}), 404)
