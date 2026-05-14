from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum

# ─── Enums ────────────────────────────────────────────────────────────────────
class UserRole(str, Enum):
    admin = "admin"
    client = "client"

class ProjectStatus(str, Enum):
    pending = "pending"
    reviewing = "reviewing"
    accepted = "accepted"
    rejected = "rejected"
    awaiting_payment = "awaiting_payment"
    in_progress = "in_progress"
    completed = "completed"
    delivered = "delivered"
    cancelled = "cancelled"

class ProjectCategory(str, Enum):
    full_stack = "Full-Stack Development"
    mern = "MERN Stack Projects"
    backend = "Backend Development"
    ml = "Machine Learning Projects"
    ai = "AI Projects"
    python_automation = "Python Automation"
    cybersecurity = "Cybersecurity Tools"
    web_app = "Web Applications"
    mobile = "Mobile Apps"
    api = "API Development"
    academic = "College/Academic Projects"
    bug_fixing = "Bug Fixing & Debugging"
    custom = "Custom Software Solutions"

class PaymentType(str, Enum):
    advance = "advance"
    final = "final"
    full = "full"

class PaymentStatus(str, Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    failed = "failed"
    refunded = "refunded"

class PaymentMethod(str, Enum):
    razorpay = "razorpay"
    stripe = "stripe"
    upi = "upi"

# ─── User Models ──────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: Optional[str] = ""

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    phone: Optional[str] = ""
    avatar: Optional[str] = ""
    is_active: bool
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# ─── Project Models ───────────────────────────────────────────────────────────
class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=20)
    category: ProjectCategory
    budget_min: float = Field(..., gt=0)
    budget_max: float = Field(..., gt=0)
    deadline: str  # ISO date string
    tech_stack: Optional[List[str]] = []
    requirements: Optional[str] = ""

class ProjectUpdate(BaseModel):
    status: Optional[ProjectStatus] = None
    admin_notes: Optional[str] = None
    progress_percentage: Optional[int] = Field(None, ge=0, le=100)
    estimated_delivery: Optional[str] = None
    completed_file_url: Optional[str] = None

class ProjectReview(BaseModel):
    action: str  # "accept" or "reject"
    admin_notes: Optional[str] = ""
    rejection_reason: Optional[str] = ""

class ProjectOut(BaseModel):
    id: str
    title: str
    description: str
    category: str
    budget_min: float
    budget_max: float
    deadline: str
    status: str
    client_id: str
    client_name: str
    client_email: str
    tech_stack: List[str]
    requirements: str
    files: List[str]
    admin_notes: str
    rejection_reason: str
    progress_percentage: int
    estimated_delivery: Optional[str]
    completed_file_url: Optional[str]
    advance_paid: bool
    final_paid: bool
    total_amount: Optional[float]
    advance_amount: Optional[float]
    created_at: datetime
    updated_at: datetime

# ─── Payment Models ───────────────────────────────────────────────────────────
class PaymentCreate(BaseModel):
    project_id: str
    payment_type: PaymentType
    payment_method: PaymentMethod
    amount: float

class PaymentVerify(BaseModel):
    payment_id: str
    order_id: str
    signature: str
    project_id: str
    payment_type: str

class StripePaymentCreate(BaseModel):
    project_id: str
    payment_type: PaymentType
    amount: float

# ─── Notification Models ──────────────────────────────────────────────────────
class NotificationCreate(BaseModel):
    user_id: str
    title: str
    message: str
    type: str = "info"  # info, success, warning, error

# ─── Chat Models ──────────────────────────────────────────────────────────────
class MessageCreate(BaseModel):
    project_id: str
    message: str
    message_type: str = "text"  # text, file

class AIMessageCreate(BaseModel):
    message: str
    context: Optional[str] = ""
