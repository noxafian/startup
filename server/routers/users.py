from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db, User, Project
from auth import get_current_user, serialize_user

router = APIRouter()


@router.get("/profile")
def get_profile(current_user: User = Depends(get_current_user)):
    """Get the current user's profile"""
    return serialize_user(current_user)


@router.get("/dashboard")
def client_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns dashboard stats for the logged-in client.
    Just counts - the actual project list comes from /projects/my-projects
    """
    projects = db.query(Project).filter(Project.client_id == current_user.id).all()

    total = len(projects)
    pending = sum(1 for p in projects if p.status == "pending")
    in_progress = sum(1 for p in projects if p.status == "in_progress")
    completed = sum(1 for p in projects if p.status in ["completed", "delivered"])

    return {
        "stats": {
            "total_projects": total,
            "pending": pending,
            "in_progress": in_progress,
            "completed": completed,
        }
    }
