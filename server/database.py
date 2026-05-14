from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from passlib.context import CryptContext
import os
import enum
import datetime
import json
from dotenv import load_dotenv

load_dotenv()

# grab the database URL from env, default to local sqlite
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./nexafian.db")

# SQLite needs this flag to work with FastAPI's async stuff
# for postgres/mysql you'd just remove connect_args entirely
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ─── Status / Role Enums ──────────────────────────────────────────────────────

class ProjectStatus(str, enum.Enum):
    pending = "pending"
    reviewing = "reviewing"
    accepted = "accepted"
    rejected = "rejected"
    in_progress = "in_progress"
    completed = "completed"
    delivered = "delivered"
    cancelled = "cancelled"

class UserRole(str, enum.Enum):
    admin = "admin"
    client = "client"


# ─── Database Models ──────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    phone = Column(String(20), default="")
    role = Column(String(20), default="client")
    is_active = Column(Boolean, default=True)
    avatar = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    budget_min = Column(Float, default=0)
    budget_max = Column(Float, default=0)
    deadline = Column(String(50), default="")
    tech_stack = Column(Text, default="")       # stored as JSON string
    requirements = Column(Text, default="")
    files = Column(Text, default="")            # stored as JSON string
    status = Column(String(50), default="pending")
    client_id = Column(Integer, index=True)
    client_name = Column(String(100), default="")
    client_email = Column(String(200), default="")
    admin_notes = Column(Text, default="")
    rejection_reason = Column(Text, default="")
    progress_percentage = Column(Integer, default=0)
    estimated_delivery = Column(String(50), nullable=True)
    completed_file_url = Column(String(500), nullable=True)

    # Payment tracking - admin marks these manually after receiving payment
    advance_paid = Column(Boolean, default=False)
    final_paid = Column(Boolean, default=False)
    total_amount = Column(Float, nullable=True)
    advance_amount = Column(Float, nullable=True)
    final_amount = Column(Float, nullable=True)
    payment_notes = Column(Text, default="")

    # Client has 2-4 days to pay advance or project gets cancelled
    advance_deadline = Column(DateTime, nullable=True)
    advance_deadline_days = Column(Integer, default=3)

    # Track which admin reviewed this
    reviewed_by = Column(String(100), default="")
    reviewed_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(50), index=True)    # int id or "admin"
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(20), default="info")   # info | success | warning | error
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, index=True)
    sender_id = Column(Integer)
    sender_name = Column(String(100), default="")
    sender_role = Column(String(20), default="client")
    message = Column(Text, nullable=False)
    message_type = Column(String(20), default="text")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


# ─── Utility Functions ────────────────────────────────────────────────────────

def get_db():
    """Dependency that yields a DB session and closes it when done"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def to_list(val: str):
    """Parse a JSON list from a DB text field. Returns empty list on failure."""
    if not val:
        return []
    try:
        return json.loads(val)
    except Exception:
        return []


def from_list(lst: list):
    """Convert a Python list to JSON string for storing in DB"""
    return json.dumps(lst) if lst else "[]"


def _seed_admin(db: Session, name: str, email: str, password: str):
    """Create an admin account if it doesn't already exist"""
    existing = db.query(User).filter(User.email == email).first()
    if not existing:
        hashed = pwd_context.hash(password)
        db.add(User(
            name=name,
            email=email,
            password=hashed,
            role="admin",
            is_active=True,
            phone=""
        ))
        db.commit()
        print(f"✅ Admin created: {email}")
    else:
        print(f"ℹ️  Admin already exists: {email}")


def init_db():
    """
    Creates all tables and seeds default admin accounts.
    Called once on app startup.
    """
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        # seed the primary admin account
        _seed_admin(
            db,
            name=os.getenv("ADMIN1_NAME", "Super Admin"),
            email=os.getenv("ADMIN1_EMAIL", "admin@nexafian.tech"),
            password=os.getenv("ADMIN1_PASSWORD", "Admin@Nexafian2024"),
        )
        # seed a secondary admin account
        _seed_admin(
            db,
            name=os.getenv("ADMIN2_NAME", "Admin Two"),
            email=os.getenv("ADMIN2_EMAIL", "admin2@nexafian.tech"),
            password=os.getenv("ADMIN2_PASSWORD", "Admin2@Nexafian2024"),
        )
    finally:
        db.close()

    print("✅ Database ready:", DATABASE_URL)
