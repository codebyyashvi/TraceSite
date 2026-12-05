import hashlib
import hmac
import os
import re
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Response, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel
from pymongo import ReturnDocument

from db import get_users_collection

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class GoogleAuthRequest(BaseModel):
    credential: str


class SignupRequest(BaseModel):
    name: str = ""
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def hash_password(password: str) -> str:
    """Hash a password with a random 16-byte salt using scrypt."""
    salt = os.urandom(16)
    derived = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1)
    return f"{salt.hex()}:{derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored scrypt salt:hash string."""
    try:
        salt_hex, hash_hex = stored_hash.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
    except ValueError:
        return False

    derived = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1)
    return hmac.compare_digest(derived, expected)


def serialize_user(user_doc: dict) -> dict:
    """Convert a MongoDB user document to a safe API response dict."""
    return {
        "id": str(user_doc["_id"]),
        "googleId": user_doc.get("googleId"),
        "email": user_doc["email"],
        "name": user_doc.get("name", ""),
        "picture": user_doc.get("picture", ""),
        "authProvider": user_doc.get("authProvider", "google" if user_doc.get("googleId") else "local"),
        "emailVerified": user_doc.get("emailVerified", False),
        "lastLoginAt": user_doc["lastLoginAt"].isoformat() if user_doc.get("lastLoginAt") else None,
        "createdAt": user_doc["createdAt"].isoformat() if user_doc.get("createdAt") else None,
    }


@router.post("/signup")
def signup(payload: SignupRequest, response: Response):
    """Create a new email/password account in the MongoDB users collection."""
    email = payload.email.strip().lower()
    name = payload.name.strip()
    password = payload.password

    if not EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )

    if len(password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long.",
        )

    users = get_users_collection()
    existing = users.find_one({"email": email})
    if existing:
        if existing.get("passwordHash"):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists. Please sign in.",
            )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This email is registered with Google. Please sign in with Google.",
        )

    now = datetime.now(timezone.utc)
    doc = {
        "email": email,
        "name": name or email.split("@", 1)[0],
        "passwordHash": hash_password(password),
        "authProvider": "local",
        "picture": "",
        "emailVerified": False,
        "lastLoginAt": now,
        "createdAt": now,
        "updatedAt": now,
    }
    result = users.insert_one(doc)
    doc["_id"] = result.inserted_id

    response.status_code = status.HTTP_201_CREATED
    return {"isNewUser": True, "user": serialize_user(doc)}


@router.post("/login")
def login(payload: LoginRequest):
    """Authenticate an existing user with email and password."""
    email = payload.email.strip().lower()
    password = payload.password

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required.",
        )

    users = get_users_collection()
    user_doc = users.find_one({"email": email})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    password_hash = user_doc.get("passwordHash")
    if not password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account uses Google Sign-In. Please continue with Google.",
        )

    if not verify_password(password, password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    now = datetime.now(timezone.utc)
    updated_doc = users.find_one_and_update(
        {"_id": user_doc["_id"]},
        {"$set": {"lastLoginAt": now, "updatedAt": now}},
        return_document=ReturnDocument.AFTER,
    )
    return {"isNewUser": False, "user": serialize_user(updated_doc)}


@router.post("/google")
def google_sign_in(payload: GoogleAuthRequest, response: Response):
    """Verify a Google ID token and upsert the user in MongoDB users collection."""
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not client_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GOOGLE_CLIENT_ID is not configured on the server.",
        )

    if not payload.credential.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Google credential token.",
        )

    try:
        token_info = id_token.verify_oauth2_token(
            payload.credential,
            google_requests.Request(),
            client_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google credential token.",
        ) from exc

    google_id = token_info.get("sub")
    email = (token_info.get("email") or "").strip().lower()
    if not google_id or not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Google token payload.",
        )

    now = datetime.now(timezone.utc)
    users = get_users_collection()
    existing = users.find_one({"$or": [{"googleId": google_id}, {"email": email}]})
    is_new_user = existing is None

    if existing:
        update_fields = {
            "googleId": google_id,
            "email": email,
            "picture": token_info.get("picture") or existing.get("picture", ""),
            "emailVerified": bool(token_info.get("email_verified", existing.get("emailVerified", False))),
            "lastLoginAt": now,
            "updatedAt": now,
        }
        if not existing.get("name"):
            update_fields["name"] = (token_info.get("name") or "").strip()

        user_doc = users.find_one_and_update(
            {"_id": existing["_id"]},
            {"$set": update_fields},
            return_document=ReturnDocument.AFTER,
        )
    else:
        user_doc = {
            "googleId": google_id,
            "email": email,
            "name": (token_info.get("name") or "").strip(),
            "picture": token_info.get("picture") or "",
            "authProvider": "google",
            "emailVerified": bool(token_info.get("email_verified", False)),
            "lastLoginAt": now,
            "createdAt": now,
            "updatedAt": now,
        }
        result = users.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id

    response.status_code = status.HTTP_201_CREATED if is_new_user else status.HTTP_200_OK
    return {"isNewUser": is_new_user, "user": serialize_user(user_doc)}
