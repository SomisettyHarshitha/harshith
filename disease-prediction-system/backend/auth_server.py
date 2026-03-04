"""
MediPredict - Doctor Authentication Server
Run: python auth_server.py
Port: 5001
Default login: doctor@medipredict.com / Doctor@1234
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import jwt
import bcrypt
import sqlite3
import datetime
import os
import re

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)

SECRET_KEY = os.environ.get("JWT_SECRET", "medipredict-secure-secret-key-2024")
DB_PATH = os.path.join(os.path.dirname(__file__), "doctors.db")


# ─── Database ──────────────────────────────────────────────────────────────────

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS doctors (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            name            TEXT    NOT NULL,
            email           TEXT    UNIQUE NOT NULL,
            password_hash   TEXT    NOT NULL,
            license_number  TEXT    UNIQUE NOT NULL,
            specialization  TEXT    DEFAULT 'General Medicine',
            hospital        TEXT    DEFAULT '',
            is_active       INTEGER DEFAULT 1,
            created_at      TEXT    DEFAULT CURRENT_TIMESTAMP,
            last_login      TEXT
        )
    """)

    # Seed default doctor
    seed_email = "doctor@medipredict.com"
    if not c.execute("SELECT 1 FROM doctors WHERE email=?", (seed_email,)).fetchone():
        pw = bcrypt.hashpw(b"Doctor@1234", bcrypt.gensalt()).decode()
        c.execute(
            "INSERT INTO doctors (name,email,password_hash,license_number,specialization,hospital) VALUES (?,?,?,?,?,?)",
            ("Dr. Sarah Ahmed", seed_email, pw, "LIC-00001", "Cardiology", "MediPredict General Hospital")
        )
    conn.commit()
    conn.close()


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ─── Helpers ───────────────────────────────────────────────────────────────────

def make_token(doctor):
    payload = {
        "sub": doctor["id"],
        "email": doctor["email"],
        "name": doctor["name"],
        "role": "doctor",
        "iat": datetime.datetime.utcnow(),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=12),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def decode_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def auth_required(f):
    from functools import wraps
    @wraps(f)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"error": "No token provided"}), 401
        payload = decode_token(header[7:])
        if not payload or payload.get("role") != "doctor":
            return jsonify({"error": "Invalid or expired token"}), 401
        request.doctor_payload = payload
        return f(*args, **kwargs)
    return wrapper


def valid_email(e):
    return re.match(r"^[\w.+-]+@[\w-]+\.[a-z]{2,}$", e, re.I)


def doctor_dict(row, include_sensitive=False):
    d = {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "license_number": row["license_number"],
        "specialization": row["specialization"],
        "hospital": row["hospital"],
        "is_active": bool(row["is_active"]),
        "created_at": row["created_at"],
    }
    if include_sensitive:
        d["last_login"] = row["last_login"]
    return d


# ─── Auth Routes ───────────────────────────────────────────────────────────────

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    db = get_db()
    row = db.execute("SELECT * FROM doctors WHERE email=?", (email,)).fetchone()

    if not row:
        db.close()
        return jsonify({"error": "No doctor account found with that email"}), 401

    if not row["is_active"]:
        db.close()
        return jsonify({"error": "Your account has been deactivated. Contact the admin."}), 403

    if not bcrypt.checkpw(password.encode(), row["password_hash"].encode()):
        db.close()
        return jsonify({"error": "Incorrect password"}), 401

    # Update last login
    db.execute("UPDATE doctors SET last_login=? WHERE id=?",
               (datetime.datetime.utcnow().isoformat(), row["id"]))
    db.commit()
    db.close()

    token = make_token(row)
    return jsonify({
        "token": token,
        "doctor": doctor_dict(row, include_sensitive=True),
        "expires_in": 43200  # 12 hours in seconds
    })


@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    license_number = data.get("license_number", "").strip().upper()
    specialization = data.get("specialization", "General Medicine").strip()
    hospital = data.get("hospital", "").strip()

    # Validation
    errors = []
    if not name or len(name) < 2:
        errors.append("Full name is required (min 2 chars)")
    if not email or not valid_email(email):
        errors.append("Valid email is required")
    if not password or len(password) < 8:
        errors.append("Password must be at least 8 characters")
    if not license_number:
        errors.append("Medical license number is required")

    if errors:
        return jsonify({"error": errors[0], "errors": errors}), 400

    pw_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    db = get_db()
    try:
        cursor = db.execute(
            "INSERT INTO doctors (name,email,password_hash,license_number,specialization,hospital) VALUES (?,?,?,?,?,?)",
            (name, email, pw_hash, license_number, specialization, hospital)
        )
        doctor_id = cursor.lastrowid
        db.commit()
        row = db.execute("SELECT * FROM doctors WHERE id=?", (doctor_id,)).fetchone()
        token = make_token(row)
        result = doctor_dict(row)
        db.close()
        return jsonify({"token": token, "doctor": result, "message": "Account created successfully"}), 201
    except sqlite3.IntegrityError as e:
        db.close()
        if "email" in str(e):
            return jsonify({"error": "An account with this email already exists"}), 409
        if "license_number" in str(e):
            return jsonify({"error": "This license number is already registered"}), 409
        return jsonify({"error": "Registration failed"}), 409


@app.route("/api/auth/me", methods=["GET"])
@auth_required
def me():
    db = get_db()
    row = db.execute("SELECT * FROM doctors WHERE id=?", (request.doctor_payload["sub"],)).fetchone()
    db.close()
    if not row:
        return jsonify({"error": "Doctor not found"}), 404
    return jsonify(doctor_dict(row, include_sensitive=True))


@app.route("/api/auth/logout", methods=["POST"])
@auth_required
def logout():
    return jsonify({"message": "Logged out successfully"})


@app.route("/api/auth/change-password", methods=["POST"])
@auth_required
def change_password():
    data = request.get_json(silent=True) or {}
    current = data.get("current_password", "")
    new_pw = data.get("new_password", "")

    if not current or not new_pw:
        return jsonify({"error": "Both current and new password required"}), 400
    if len(new_pw) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400

    db = get_db()
    row = db.execute("SELECT * FROM doctors WHERE id=?", (request.doctor_payload["sub"],)).fetchone()
    if not bcrypt.checkpw(current.encode(), row["password_hash"].encode()):
        db.close()
        return jsonify({"error": "Current password is incorrect"}), 401

    new_hash = bcrypt.hashpw(new_pw.encode(), bcrypt.gensalt()).decode()
    db.execute("UPDATE doctors SET password_hash=? WHERE id=?", (new_hash, row["id"]))
    db.commit()
    db.close()
    return jsonify({"message": "Password updated successfully"})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "MediPredict Auth"})


if __name__ == "__main__":
    init_db()
    print("\n✅ MediPredict Auth Server")
    print("   URL:      http://localhost:5001")
    print("   Login:    doctor@medipredict.com")
    print("   Password: Doctor@1234\n")
    app.run(port=5001, debug=True)
