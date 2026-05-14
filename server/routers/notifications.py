from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db, Notification
from auth import get_current_user

router = APIRouter()


@router.get("/")
def get_notifications(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get notifications for the current user.
    Admins also see notifications sent to "admin" (broadcast).
    """
    user_id_str = str(current_user.id)

    if current_user.role == "admin":
        # admins see their own + any sent to "admin"
        notifs = db.query(Notification).filter(
            Notification.user_id.in_([user_id_str, "admin"])
        ).order_by(Notification.created_at.desc()).limit(50).all()
    else:
        notifs = db.query(Notification).filter(
            Notification.user_id == user_id_str
        ).order_by(Notification.created_at.desc()).limit(50).all()

    return [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "type": n.type,
            "read": n.is_read,
            "created_at": n.created_at.isoformat()
        }
        for n in notifs
    ]


@router.put("/{notif_id}/read")
def mark_read(
    notif_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a single notification as read"""
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if n:
        n.is_read = True
        db.commit()
    return {"message": "Marked as read"}


@router.put("/mark-all-read")
def mark_all_read(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all of the user's notifications as read at once"""
    db.query(Notification).filter(
        Notification.user_id == str(current_user.id)
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read"}


@router.get("/unread-count")
def unread_count(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns just the count of unread notifications - used for the bell badge"""
    count = db.query(Notification).filter(
        Notification.user_id == str(current_user.id),
        Notification.is_read == False
    ).count()
    return {"count": count}
