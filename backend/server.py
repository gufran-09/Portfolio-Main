import asyncio
from collections import defaultdict, deque
from contextlib import suppress
import re
import time
import requests
from fastapi import FastAPI, APIRouter, HTTPException, Query, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection (optional so chat API can run standalone)
mongo_url = os.environ.get('MONGO_URL')
db_name = os.environ.get('DB_NAME')
client = AsyncIOMotorClient(mongo_url) if mongo_url else None
db = client[db_name] if (client is not None and db_name) else None

# One entry per collection: every field a route filters, sorts or dedupes on. Add the index in the same edit as the query.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("timestamp", DESCENDING)], name="timestamp_desc"),
    ],
}


async def ensure_indexes() -> None:
    if db is None:
        return
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    # Exclude MongoDB's _id field from the query results
    if db is None:
        return []
    status_checks = await db.status_checks.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# ─── Gufran AI Chat Endpoint ───────────────────────────────────────────────────
RATE_LIMIT_WINDOW_SEC = 60
RATE_LIMIT_MAX_REQUESTS = 20
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


class ChatTurn(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1200)
    history: List[ChatTurn] = Field(default_factory=list, max_length=10)
    systemPrompt: Optional[str] = Field(default=None, max_length=8000)


def _sanitize_text(text: str) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text).strip()


def _check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    bucket = _rate_buckets[client_ip]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
        raise HTTPException(status_code=429, detail="Too many requests. Please wait a moment and try again.")
    bucket.append(now)


def _knowledge_grounded_reply(message: str) -> str:
    q = message.lower()

    if any(k in q for k in ["who is gufran", "about gufran", "introduce", "who are you"]):
        return (
            "I'm **Gufran AI**, representing **Gufran Ahmed** — a Software Engineer and Computer Science & Engineering "
            "undergraduate at **Vardhaman College of Engineering, Hyderabad** (B.Tech, graduating 2028).\n\n"
            "He specializes in **Backend Engineering, Java, Spring Boot, Cloud-Native Solutions, and AI-Powered Applications**, "
            "with hands-on production experience building web platforms, payment integrations, and distributed systems."
        )

    if any(k in q for k in ["specialize", "focus", "backend", "why is he interested"]):
        return (
            "Gufran specializes in **Backend Engineering**, **Java & Spring Boot**, **Cloud-Native Solutions**, and **AI-Powered Applications**.\n\n"
            "He enjoys designing robust REST APIs, distributed systems, microservices architectures, and database schemas that hold up in production — "
            "which he's practiced on platforms like **Flyout Tours** (4,700+ active users) and **FreshTiffin / Cloud Catering**."
        )

    if any(k in q for k in ["project", "flyout", "aegis", "agent ascend", "catering", "freshtiffin"]):
        return (
            "Here are Gufran's key projects:\n"
            "- **Flyout Tours** *(Production)*: Travel platform engineered independently for **4,700+ active users**, with 3 payment gateways (Ziina, Tabby, Tamara), HMAC-SHA256 webhook verification, and 20+ REST API routes.\n"
            "- **Cloud Catering / FreshTiffin** *(Production)*: Subscription meal-kit platform with Stripe Checkout, webhook-driven fulfillment, admin dashboard, and Supabase Row-Level Security.\n"
            "- **Aegis Risk** *(Completed)*: Explainable credit-risk assessment using XGBoost (255K loan records, 0.71 AUC-ROC) and TreeSHAP, served via AWS Lambda, API Gateway, and Step Functions.\n"
            "- **Agent Ascend** *(Hackathon Runner-Up)*: Multi-model AI orchestration project that placed runner-up among 1,200+ applicants."
        )

    if any(k in q for k in ["aws", "cloud", "docker", "certif"]):
        return (
            "Gufran is an **AWS Certified Cloud Practitioner** (scored **100%**) and leads the **AWS Student Builder Group** "
            "at Vardhaman College of Engineering, where he organizes cloud workshops for students.\n\n"
            "In his projects, he has worked with **AWS Lambda**, **API Gateway**, **Step Functions**, **Docker**, and **Cloudflare**."
        )

    if any(k in q for k in ["language", "skill", "stack", "tech", "java", "spring", "typescript"]):
        return (
            "Gufran works across:\n"
            "- **Languages**: Java, Python, JavaScript, TypeScript, SQL\n"
            "- **Backend & Frameworks**: Spring Boot, Node.js, Express.js, Next.js, React, REST APIs\n"
            "- **Databases & Cloud**: PostgreSQL, Supabase, MongoDB, AWS, Docker, Git\n\n"
            "He also scored **94%** in NPTEL's Programming in Java (2025) and holds the **Oracle Agentic AI Certified Foundations Associate** credential."
        )

    if any(k in q for k in ["education", "college", "school", "cgpa", "degree", "intermediate"]):
        return (
            "Here is Gufran's academic journey:\n"
            "- **Vardhaman College of Engineering** — B.Tech in Computer Science & Engineering (`2024 – 2028`, currently pursuing, CGPA `8.75 / 10`)\n"
            "- **Sri Chaitanya College** — Intermediate (Class XI – XII), MPC stream (`93%`)\n"
            "- **Sri Chaitanya School** — Secondary School Education (`95%`)"
        )

    if any(k in q for k in ["contact", "email", "reach", "hire", "github", "linkedin", "connect"]):
        return (
            "You can reach Gufran directly at:\n"
            "- **Email**: gufranahmed0921@gmail.com\n"
            "- **GitHub**: [github.com/gufran-09](https://github.com/gufran-09)\n"
            "- **LeetCode**: [leetcode.com/u/gufran_21](https://leetcode.com/u/gufran_21/)\n"
            "- **Codolio**: [codolio.com/profile/gufran_21](https://codolio.com/profile/gufran_21)"
        )

    return (
        "I can help you explore **Gufran Ahmed's** background as a Software Engineer — including his **projects** "
        "(Flyout Tours, Cloud Catering, Aegis Risk, Agent Ascend), **backend & AWS experience**, **skills**, **education**, or **contact details**.\n\n"
        "If you're asking something outside his portfolio, feel free to clarify and I'll do my best to help!"
    )


def _call_external_llm(message: str, history: List[ChatTurn], system_prompt: str) -> Optional[str]:
    openai_key = os.environ.get("OPENAI_API_KEY")
    if openai_key:
        msgs = [{"role": "system", "content": system_prompt}]
        for turn in history[-8:]:
            msgs.append({"role": turn.role, "content": _sanitize_text(turn.content)})
        msgs.append({"role": "user", "content": message})
        resp = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
            json={"model": os.environ.get("OPENAI_MODEL", "gpt-4o-mini"), "messages": msgs, "temperature": 0.6, "max_tokens": 500},
            timeout=20,
        )
        if resp.ok:
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()

    gemini_key = os.environ.get("GEMINI_API_KEY")
    if gemini_key:
        contents = []
        for turn in history[-8:]:
            role = "model" if turn.role == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": _sanitize_text(turn.content)}]})
        contents.append({"role": "user", "parts": [{"text": message}]})
        resp = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}",
            json={
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": contents,
                "generationConfig": {"temperature": 0.6, "maxOutputTokens": 500},
            },
            timeout=20,
        )
        if resp.ok:
            data = resp.json()
            candidates = data.get("candidates") or []
            if candidates:
                parts = candidates[0].get("content", {}).get("parts") or []
                if parts:
                    return parts[0].get("text", "").strip()
    return None


@api_router.get("/chat/health")
async def chat_health():
    return {"ok": True, "service": "gufran-ai"}


@api_router.post("/chat")
async def chat_endpoint(payload: ChatRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    cleaned = _sanitize_text(payload.message)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    system_prompt = _sanitize_text(payload.systemPrompt or "") or (
        "You are Gufran AI, personal AI assistant for Gufran Ahmed, Software Engineer."
    )

    try:
        llm_reply = _call_external_llm(cleaned, payload.history, system_prompt)
    except Exception as exc:
        logger.warning("External LLM call failed, using grounded fallback: %s", exc)
        llm_reply = None

    reply = llm_reply or _knowledge_grounded_reply(cleaned)
    return {"reply": reply}


# ─── Contact Form Endpoint (Resend) ───────────────────────────────────────────
CONTACT_RATE_WINDOW_SEC = 600
CONTACT_RATE_MAX_REQUESTS = 5
_contact_buckets: dict[str, deque[float]] = defaultdict(deque)
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=160)
    subject: str = Field(..., min_length=2, max_length=150)
    message: str = Field(..., min_length=10, max_length=2000)
    website: Optional[str] = Field(default="", max_length=200)


@api_router.post("/contact")
async def contact_endpoint(payload: ContactRequest, request: Request):
    # Honeypot spam check
    if payload.website and payload.website.strip():
        return {"ok": True, "message": "Thanks for reaching out!"}

    client_ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    bucket = _contact_buckets[client_ip]
    while bucket and now - bucket[0] > CONTACT_RATE_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= CONTACT_RATE_MAX_REQUESTS:
        raise HTTPException(
            status_code=429,
            detail="Too many contact requests. Please wait a few minutes and try again.",
        )
    bucket.append(now)

    name = _sanitize_text(payload.name)
    email = _sanitize_text(payload.email)
    subject = _sanitize_text(payload.subject)
    message = _sanitize_text(payload.message)

    if not _EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    resend_key = os.environ.get("RESEND_API_KEY")
    if not resend_key:
        raise HTTPException(
            status_code=503,
            detail="Email delivery is not configured yet (missing RESEND_API_KEY on server). Please email gufranahmed0921@gmail.com directly.",
        )

    to_email = os.environ.get("CONTACT_TO_EMAIL", "gufranahmed0921@gmail.com")
    from_email = os.environ.get("CONTACT_FROM_EMAIL", "Portfolio Contact <onboarding@resend.dev>")

    resp = requests.post(
        "https://api.resend.com/emails",
        headers={
            "Authorization": f"Bearer {resend_key}",
            "Content-Type": "application/json",
        },
        json={
            "from": from_email,
            "to": [to_email],
            "reply_to": email,
            "subject": f"[Portfolio] {subject}",
            "text": f"Name: {name}\nEmail: {email}\nSubject: {subject}\n\n{message}",
        },
        timeout=15,
    )

    if not resp.ok:
        logger.error("Resend delivery failed (%s): %s", resp.status_code, resp.text)
        raise HTTPException(
            status_code=502,
            detail="Unable to deliver message via Resend right now. Please try again later.",
        )

    return {"ok": True, "message": "Thanks for reaching out! Your message has been sent."}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())  # background: a big index build must not block boot

@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()  # stop a build still running before its client closes
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    if client is not None:
        client.close()