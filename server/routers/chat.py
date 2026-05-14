from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional

from database import get_db, Message
from auth import get_current_user
from pydantic import BaseModel

router = APIRouter()


# ─── Request Models ───────────────────────────────────────────────────────────

class MsgCreate(BaseModel):
    message: str
    message_type: Optional[str] = "text"

class AIMsg(BaseModel):
    message: str


# ─── Project Chat ─────────────────────────────────────────────────────────────

@router.get("/{project_id}/messages")
def get_messages(
    project_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all messages for a project, ordered oldest first"""
    msgs = db.query(Message).filter(
        Message.project_id == project_id
    ).order_by(Message.created_at.asc()).all()

    return [
        {
            "id": m.id,
            "project_id": m.project_id,
            "sender_id": m.sender_id,
            "sender_name": m.sender_name,
            "sender_role": m.sender_role,
            "message": m.message,
            "message_type": m.message_type,
            "created_at": m.created_at.isoformat(),
        }
        for m in msgs
    ]


@router.post("/{project_id}/messages")
def send_message(
    project_id: int,
    data: MsgCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a project chat"""
    msg = Message(
        project_id=project_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        sender_role=current_user.role,
        message=data.message,
        message_type=data.message_type,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    return {
        "id": msg.id,
        "sender_name": msg.sender_name,
        "sender_role": msg.sender_role,
        "message": msg.message,
        "created_at": msg.created_at.isoformat(),
    }


# ─── AI Assistant ─────────────────────────────────────────────────────────────

@router.post("/ai-assistant")
def ai_chat(data: AIMsg):
    """
    Simple keyword-based AI assistant.
    Handles common questions about pricing, timelines, payments etc.
    """
    msg = data.message.lower()

    # keyword → response mapping
    responses = {
        "price": (
            "Typical pricing ranges:\n"
            "• Bug fixing: ₹500 – ₹3,000\n"
            "• Simple web app: ₹5,000 – ₹20,000\n"
            "• MERN stack project: ₹15,000 – ₹50,000\n"
            "• ML/AI project: ₹25,000 – ₹1,00,000\n\n"
            "Submit your project for an exact quote!"
        ),
        "timeline": (
            "Typical timelines:\n"
            "• Bug fixing: 1–3 days\n"
            "• Simple apps: 1–2 weeks\n"
            "• Full-stack projects: 2–6 weeks\n"
            "• Complex systems: 1–3 months"
        ),
        "payment": (
            "We use a simple 50/50 payment model:\n"
            "1️⃣ Pay 50% advance after your project is accepted\n"
            "2️⃣ Pay the remaining 50% after delivery\n\n"
            "Payment details (UPI) are shared by admin after acceptance."
        ),
        "tech": (
            "Our tech stack includes:\n"
            "React, Python, FastAPI, Django, Node.js, Flutter,\n"
            "TensorFlow, MySQL, PostgreSQL, Docker, AWS and more!"
        ),
        "support": (
            "We provide:\n"
            "✅ Real-time project chat\n"
            "✅ Progress tracking dashboard\n"
            "✅ Email updates\n"
            "✅ 30-day post-delivery support"
        ),
        "refund": (
            "We stand behind our work. If we can't deliver as promised, "
            "we'll refund your advance payment — no questions asked."
        ),
        "category": (
            "We work on:\n"
            "• Full-Stack & MERN projects\n"
            "• Backend APIs & microservices\n"
            "• Machine Learning & AI\n"
            "• Python automation & scripting\n"
            "• Cybersecurity tools\n"
            "• Mobile apps (React Native / Flutter)\n"
            "• Academic & college projects\n"
            "• Bug fixing & debugging\n"
            "• Custom software solutions"
        ),
    }

    for keyword, response in responses.items():
        if keyword in msg:
            return {"response": response, "type": "info"}

    # default fallback response
    return {
        "response": (
            "Hi! I'm Nexafian's AI assistant 👋\n\n"
            "I can help you with:\n"
            "• Pricing & cost estimates\n"
            "• Tech stack recommendations\n"
            "• Payment & billing info\n"
            "• Project timelines\n\n"
            "Or just submit your project and our team will get back to you within 24 hours!"
        ),
        "type": "info",
    }
