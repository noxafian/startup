from datetime import datetime, timedelta
from typing import Optional
import os

from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from database import get_db, User

# pull config from env with sensible defaults
SECRET_KEY = os.getenv("SECRET_KEY", "nexafian_secret")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))  # 24 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer_scheme = HTTPBearer()


# ─── Password Helpers ─────────────────────────────────────────────────────────

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


# ─── JWT Helpers ──────────────────────────────────────────────────────────────

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a signed JWT token with an expiry"""
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    """Decode and validate a JWT token. Raises 401 if invalid."""
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ─── Auth Dependencies ────────────────────────────────────────────────────────

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """FastAPI dependency - extracts and validates the current user from the JWT"""
    token = credentials.credentials
    payload = decode_token(token)

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    return user


def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """FastAPI dependency - same as get_current_user but also checks admin role"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


# ─── Serializers ──────────────────────────────────────────────────────────────

def serialize_user(user: User) -> dict:
    """Convert a User DB object to a plain dict for API responses"""
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "phone": user.phone or "",
        "avatar": user.avatar or "",
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def serialize_project(p) -> dict:
    """
    Convert a Project DB object to a dict for API responses.
    Also fetches the client's phone number from the users table.
    """
    from database import to_list, SessionLocal

    # try to get client phone - not critical if it fails
    client_phone = ""
    try:
        db = SessionLocal()
        client = db.query(User).filter(User.id == p.client_id).first()
        if client:
            client_phone = client.phone or ""
        db.close()
    except Exception:
        pass

    return {
        "id": p.id,
        "title": p.title,
        "description": p.description,
        "category": p.category,
        "budget_min": p.budget_min,
        "budget_max": p.budget_max,
        "deadline": p.deadline or "",
        "status": p.status,
        "client_id": p.client_id,
        "client_name": p.client_name or "",
        "client_email": p.client_email or "",
        "client_phone": client_phone,
        "tech_stack": to_list(p.tech_stack),
        "requirements": p.requirements or "",
        "files": to_list(p.files),
        "admin_notes": p.admin_notes or "",
        "rejection_reason": p.rejection_reason or "",
        "progress_percentage": p.progress_percentage or 0,
        "estimated_delivery": p.estimated_delivery,
        "completed_file_url": p.completed_file_url,
        "advance_paid": p.advance_paid or False,
        "final_paid": p.final_paid or False,
        "total_amount": p.total_amount,
        "advance_amount": p.advance_amount,
        "final_amount": getattr(p, "final_amount", None) or p.advance_amount,
        "payment_notes": p.payment_notes or "",
        "advance_deadline": p.advance_deadline.isoformat() if getattr(p, "advance_deadline", None) else None,
        "advance_deadline_days": getattr(p, "advance_deadline_days", 3) or 3,
        "reviewed_by": getattr(p, "reviewed_by", "") or "",
        "reviewed_at": p.reviewed_at.isoformat() if getattr(p, "reviewed_at", None) else None,
        # payment info from env
        "upi_id": os.getenv("UPI_ID", "nexafian@upi"),
        "upi_name": os.getenv("UPI_NAME", "Nexafian Tech"),
        "created_at": p.created_at.isoformat() if p.created_at else None,
        "updated_at": p.updated_at.isoformat() if p.updated_at else None,
    }
