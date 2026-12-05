import os
from datetime import datetime, timedelta, timezone
import jwt
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from db import get_users_collection

JWT_ALGORITHM = "HS256"
bearer_scheme = HTTPBearer(auto_error=False)


def get_jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET")
    if not secret:
        raise RuntimeError("JWT_SECRET is not configured in backend/.env")
    return secret


def serialize_user(user_doc: dict) -> dict:
    """Convert a MongoDB user document to a safe API response dict."""
    return {
        "id": str(user_doc["_id"]),
        "googleId": user_doc.get("googleId"),
        "email": user_doc["email"],
        "name": user_doc.get("name", ""),
        "picture": user_doc.get("picture", ""),
        "authProvider": user_doc.get(
            "authProvider", "google" if user_doc.get("googleId") else "local"
        ),
        "emailVerified": user_doc.get("emailVerified", False),
        "lastLoginAt": (
            user_doc["lastLoginAt"].isoformat() if user_doc.get("lastLoginAt") else None
        ),
        "createdAt": (
            user_doc["createdAt"].isoformat() if user_doc.get("createdAt") else None
        ),
    }


def create_access_token(user_doc: dict) -> str:
    """Create a signed HS256 JWT access token for the given user document."""
    expires_days = int(os.getenv("JWT_EXPIRES_DAYS", "7"))
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_doc["_id"]),
        "email": user_doc["email"],
        "iat": now,
        "exp": now + timedelta(days=expires_days),
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    """FastAPI dependency that validates a Bearer JWT and returns the user."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            get_jwt_secret(),
            algorithms=[JWT_ALGORITHM],
        )
        user_id = payload.get("sub")
        object_id = ObjectId(user_id)
    except (jwt.PyJWTError, InvalidId, TypeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        ) from exc

    user_doc = get_users_collection().find_one({"_id": object_id})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
        )

    return serialize_user(user_doc)
