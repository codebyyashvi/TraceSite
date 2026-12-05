import os
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Response, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel
from pymongo import ReturnDocument

from db import get_users_collection

router = APIRouter(prefix="/api/auth", tags=["auth"])


class GoogleAuthRequest(BaseModel):
    credential: str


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
    existing = users.find_one({"googleId": google_id}, {"_id": 1})
    is_new_user = existing is None

    user_doc = users.find_one_and_update(
        {"googleId": google_id},
        {
            "$set": {
                "email": email,
                "name": (token_info.get("name") or "").strip(),
                "picture": token_info.get("picture") or "",
                "emailVerified": bool(token_info.get("email_verified", False)),
                "lastLoginAt": now,
                "updatedAt": now,
            },
            "$setOnInsert": {
                "googleId": google_id,
                "createdAt": now,
            },
        },
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )

    response.status_code = status.HTTP_201_CREATED if is_new_user else status.HTTP_200_OK
    return {
        "isNewUser": is_new_user,
        "user": {
            "id": str(user_doc["_id"]),
            "googleId": user_doc["googleId"],
            "email": user_doc["email"],
            "name": user_doc.get("name", ""),
            "picture": user_doc.get("picture", ""),
            "emailVerified": user_doc.get("emailVerified", False),
            "lastLoginAt": user_doc["lastLoginAt"].isoformat() if user_doc.get("lastLoginAt") else None,
            "createdAt": user_doc["createdAt"].isoformat() if user_doc.get("createdAt") else None,
        },
    }
