from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import Optional

from database import get_db, User
from auth import (
    verify_password,
    get_password_hash,
    create_access_token,
    serialize_user,
    get_current_user,
)
from pydantic import BaseModel, EmailStr

router = APIRouter()


# ─── Request Models ───────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = ""

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UpdateProfile(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    # check if email is already taken
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(data.password)
    user = User(
        name=data.name,
        email=data.email,
        password=hashed,
        phone=data.phone or "",
        role="client",
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # log them in immediately after registering
    token = create_access_token(
        {"sub": str(user.id), "role": "client"},
        timedelta(minutes=1440)
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    # same error message for both wrong email and wrong password (security)
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated. Contact support.")

    token = create_access_token(
        {"sub": str(user.id), "role": user.role},
        timedelta(minutes=1440)
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Returns the currently authenticated user's info"""
    return serialize_user(current_user)


@router.put("/profile")
def update_profile(
    data: UpdateProfile,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update name and/or phone number"""
    if data.name:
        current_user.name = data.name
    if data.phone is not None:
        current_user.phone = data.phone

    db.commit()
    db.refresh(current_user)
    return serialize_user(current_user)
