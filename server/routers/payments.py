from fastapi import APIRouter, HTTPException, Depends, Request
from database import get_db
from models import PaymentCreate, PaymentVerify, StripePaymentCreate
from auth import get_current_user, get_admin_user
from bson import ObjectId
import datetime, os, hmac, hashlib, razorpay, stripe

router = APIRouter()

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "")
STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET", "")

# ─── Razorpay ──────────────────────────────────────────────────────────────────
@router.post("/razorpay/create-order")
async def create_razorpay_order(payment: PaymentCreate, current_user=Depends(get_current_user)):
    db = get_db()
    project = await db.projects.find_one({"_id": ObjectId(payment.project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project["client_id"] != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
        amount_paise = int(payment.amount * 100)  # Convert to paise
        order_data = {
            "amount": amount_paise,
            "currency": "INR",
            "receipt": f"nexafian_{payment.project_id}_{payment.payment_type}",
            "notes": {
                "project_id": payment.project_id,
                "payment_type": payment.payment_type,
                "client_email": current_user.get("email"),
            }
        }
        order = client.order.create(data=order_data)
        
        # Save pending payment
        await db.payments.insert_one({
            "project_id": payment.project_id,
            "client_id": str(current_user["_id"]),
            "order_id": order["id"],
            "payment_type": payment.payment_type,
            "payment_method": "razorpay",
            "amount": payment.amount,
            "status": "pending",
            "created_at": datetime.datetime.utcnow(),
        })
        
        return {
            "order_id": order["id"],
            "amount": amount_paise,
            "currency": "INR",
            "key_id": RAZORPAY_KEY_ID,
            "project_title": project["title"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Razorpay error: {str(e)}")

@router.post("/razorpay/verify")
async def verify_razorpay_payment(data: PaymentVerify, current_user=Depends(get_current_user)):
    db = get_db()
    # Verify signature
    body = f"{data.order_id}|{data.payment_id}"
    expected = hmac.new(RAZORPAY_KEY_SECRET.encode(), body.encode(), hashlib.sha256).hexdigest()
    if expected != data.signature:
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    
    # Update payment record
    await db.payments.update_one(
        {"order_id": data.order_id},
        {"$set": {"status": "completed", "payment_id": data.payment_id, "completed_at": datetime.datetime.utcnow()}}
    )
    
    # Update project
    project = await db.projects.find_one({"_id": ObjectId(data.project_id)})
    if data.payment_type == "advance":
        await db.projects.update_one(
            {"_id": ObjectId(data.project_id)},
            {"$set": {"advance_paid": True, "status": "in_progress", "updated_at": datetime.datetime.utcnow()}}
        )
        msg = f"Advance payment received for '{project['title']}'. Work has started!"
    else:
        await db.projects.update_one(
            {"_id": ObjectId(data.project_id)},
            {"$set": {"final_paid": True, "updated_at": datetime.datetime.utcnow()}}
        )
        msg = f"Final payment received for '{project['title']}'. Project completed!"
    
    await db.notifications.insert_one({
        "user_id": str(current_user["_id"]),
        "title": "Payment Successful ✅",
        "message": msg,
        "type": "success",
        "read": False,
        "created_at": datetime.datetime.utcnow(),
    })
    
    return {"message": "Payment verified successfully", "status": "completed"}

# ─── Stripe ─────────────────────────────────────────────────────────────────────
@router.post("/stripe/create-intent")
async def create_stripe_intent(payment: StripePaymentCreate, current_user=Depends(get_current_user)):
    db = get_db()
    project = await db.projects.find_one({"_id": ObjectId(payment.project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    try:
        stripe.api_key = STRIPE_SECRET_KEY
        intent = stripe.PaymentIntent.create(
            amount=int(payment.amount * 100),
            currency="inr",
            metadata={
                "project_id": payment.project_id,
                "payment_type": payment.payment_type,
                "client_id": str(current_user["_id"]),
            }
        )
        await db.payments.insert_one({
            "project_id": payment.project_id,
            "client_id": str(current_user["_id"]),
            "stripe_intent_id": intent.id,
            "payment_type": payment.payment_type,
            "payment_method": "stripe",
            "amount": payment.amount,
            "status": "pending",
            "created_at": datetime.datetime.utcnow(),
        })
        return {"client_secret": intent.client_secret, "publishable_key": os.getenv("STRIPE_PUBLISHABLE_KEY")}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Stripe error: {str(e)}")

@router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature")
    try:
        event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid webhook")
    
    if event["type"] == "payment_intent.succeeded":
        intent = event["data"]["object"]
        meta = intent.get("metadata", {})
        db = get_db()
        await db.payments.update_one(
            {"stripe_intent_id": intent["id"]},
            {"$set": {"status": "completed", "completed_at": datetime.datetime.utcnow()}}
        )
        if meta.get("payment_type") == "advance":
            await db.projects.update_one(
                {"_id": ObjectId(meta["project_id"])},
                {"$set": {"advance_paid": True, "status": "in_progress", "updated_at": datetime.datetime.utcnow()}}
            )
        else:
            await db.projects.update_one(
                {"_id": ObjectId(meta["project_id"])},
                {"$set": {"final_paid": True, "updated_at": datetime.datetime.utcnow()}}
            )
    return {"received": True}

@router.get("/project/{project_id}")
async def get_project_payments(project_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    payments = await db.payments.find({"project_id": project_id}).sort("created_at", -1).to_list(50)
    for p in payments:
        p["id"] = str(p["_id"])
        del p["_id"]
    return payments
