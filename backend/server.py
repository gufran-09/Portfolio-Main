import asyncio
from collections import defaultdict, deque
from contextlib import suppress
from datetime import datetime, timezone
import json
import logging
import os
from pathlib import Path
import re
import time
from typing import AsyncGenerator, List, Optional
import uuid

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
import requests
from starlette.middleware.cors import CORSMiddleware

from knowledge_base import build_server_system_prompt, get_knowledge_stats

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("gufran_ai_backend")

# MongoDB connection (optional so chat API can run standalone)
mongo_url = os.environ.get("MONGO_URL")
db_name = os.environ.get("DB_NAME")
client = AsyncIOMotorClient(mongo_url) if mongo_url else None
db = client[db_name] if (client is not None and db_name) else None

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
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI(title="Gufran Portfolio & AI API")
api_router = APIRouter(prefix="/api")


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


@api_router.get("/")
async def root():
    return {"message": "Gufran Portfolio API"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    if db is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    if db is None:
        return []
    status_checks = (
        await db.status_checks.find({}, {"_id": 0})
        .sort("timestamp", -1)
        .limit(limit)
        .to_list(limit)
    )
    for check in status_checks:
        if isinstance(check["timestamp"], str):
            check["timestamp"] = datetime.fromisoformat(check["timestamp"])
    return status_checks


# ─── Gufran AI Chat Configuration & Security ──────────────────────────────────
RATE_LIMIT_WINDOW_SEC = int(os.environ.get("CHAT_RATE_WINDOW_SEC", "60"))
RATE_LIMIT_MAX_REQUESTS = int(os.environ.get("CHAT_RATE_MAX_REQUESTS", "20"))
LLM_TIMEOUT_SEC = float(os.environ.get("CHAT_LLM_TIMEOUT_SEC", "20"))
MAX_OUTPUT_TOKENS = int(os.environ.get("CHAT_MAX_OUTPUT_TOKENS", "550"))
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


class ChatTurn(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=1500)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    history: List[ChatTurn] = Field(default_factory=list, max_length=8)


def _sanitize_text(text: str) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text).strip()


def _client_ip_from_request(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    bucket = _rate_buckets[client_ip]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
        logger.warning("chat_rate_limit_exceeded ip=%s", client_ip)
        raise HTTPException(
            status_code=429,
            detail="You're sending messages a bit fast. Please wait a moment and try again.",
        )
    bucket.append(now)


def _select_provider() -> tuple[str, str]:
    preferred = os.environ.get("AI_PROVIDER", "").strip().lower()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()

    if preferred == "openai" and openai_key:
        return "openai", openai_key
    if preferred == "gemini" and gemini_key:
        return "gemini", gemini_key
    if gemini_key:
        return "gemini", gemini_key
    if openai_key:
        return "openai", openai_key

    raise HTTPException(
        status_code=503,
        detail="Gufran AI inference is not configured on the server yet.",
    )


def _call_openai_sync(
    api_key: str,
    message: str,
    history: List[ChatTurn],
    system_prompt: str,
) -> tuple[str, dict]:
    model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
    msgs = [{"role": "system", "content": system_prompt}]
    for turn in history[-8:]:
        msgs.append({"role": turn.role, "content": _sanitize_text(turn.content)})
    msgs.append({"role": "user", "content": message})

    last_exc: Optional[Exception] = None
    for attempt in range(2):
        try:
            resp = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": msgs,
                    "temperature": 0.5,
                    "max_tokens": MAX_OUTPUT_TOKENS,
                },
                timeout=LLM_TIMEOUT_SEC,
            )
            if resp.status_code == 429:
                if attempt == 0:
                    time.sleep(0.8)
                    continue
                raise HTTPException(
                    status_code=429,
                    detail="AI provider rate limit reached. Please try again shortly.",
                )
            if resp.status_code in (401, 403):
                logger.error("OpenAI authentication failed status=%s", resp.status_code)
                raise HTTPException(
                    status_code=503,
                    detail="Gufran AI service credentials are invalid on the server.",
                )
            if resp.status_code >= 500:
                if attempt == 0:
                    time.sleep(0.6)
                    continue
                raise HTTPException(
                    status_code=503,
                    detail="AI provider is temporarily unavailable. Please try again.",
                )
            if not resp.ok:
                raise HTTPException(
                    status_code=502,
                    detail="Unable to generate a response right now. Please try again.",
                )
            data = resp.json()
            text = (data.get("choices") or [{}])[0].get("message", {}).get("content", "").strip()
            if not text:
                raise HTTPException(status_code=502, detail="Empty response from AI provider.")
            return text, data.get("usage") or {}
        except requests.Timeout as exc:
            last_exc = exc
            if attempt == 0:
                continue
            raise HTTPException(
                status_code=504,
                detail="Gufran AI timed out while thinking. Please try again.",
            ) from exc
        except requests.RequestException as exc:
            last_exc = exc
            if attempt == 0:
                time.sleep(0.5)
                continue
            raise HTTPException(
                status_code=503,
                detail="Unable to reach AI provider right now. Please try again.",
            ) from exc

    raise HTTPException(status_code=503, detail=f"AI request failed: {last_exc}")


def _call_gemini_sync(
    api_key: str,
    message: str,
    history: List[ChatTurn],
    system_prompt: str,
) -> tuple[str, dict]:
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    contents = []
    for turn in history[-8:]:
        role = "model" if turn.role == "assistant" else "user"
        contents.append({"role": role, "parts": [{"text": _sanitize_text(turn.content)}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    last_exc: Optional[Exception] = None

    for attempt in range(2):
        try:
            resp = requests.post(
                url,
                headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                json={
                    "system_instruction": {"parts": [{"text": system_prompt}]},
                    "contents": contents,
                    "generationConfig": {
                        "temperature": 0.5,
                        "maxOutputTokens": MAX_OUTPUT_TOKENS,
                    },
                },
                timeout=LLM_TIMEOUT_SEC,
            )
            if resp.status_code == 429:
                if attempt == 0:
                    time.sleep(0.8)
                    continue
                raise HTTPException(
                    status_code=429,
                    detail="AI provider rate limit reached. Please try again shortly.",
                )
            if resp.status_code in (401, 403):
                logger.error("Gemini authentication failed status=%s", resp.status_code)
                raise HTTPException(
                    status_code=503,
                    detail="Gufran AI service credentials are invalid on the server.",
                )
            if resp.status_code >= 500:
                if attempt == 0:
                    time.sleep(0.6)
                    continue
                raise HTTPException(
                    status_code=503,
                    detail="AI provider is temporarily unavailable. Please try again.",
                )
            if not resp.ok:
                raise HTTPException(
                    status_code=502,
                    detail="Unable to generate a response right now. Please try again.",
                )

            data = resp.json()
            candidates = data.get("candidates") or []
            parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
            text = "".join(p.get("text", "") for p in parts).strip()
            if not text:
                raise HTTPException(status_code=502, detail="Empty response from AI provider.")
            return text, data.get("usageMetadata") or {}
        except requests.Timeout as exc:
            last_exc = exc
            if attempt == 0:
                continue
            raise HTTPException(
                status_code=504,
                detail="Gufran AI timed out while thinking. Please try again.",
            ) from exc
        except requests.RequestException as exc:
            last_exc = exc
            if attempt == 0:
                time.sleep(0.5)
                continue
            raise HTTPException(
                status_code=503,
                detail="Unable to reach AI provider right now. Please try again.",
            ) from exc

    raise HTTPException(status_code=503, detail=f"AI request failed: {last_exc}")


def _stream_gemini_sync(
    api_key: str,
    message: str,
    history: List[ChatTurn],
    system_prompt: str,
):
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    contents = []
    for turn in history[-8:]:
        role = "model" if turn.role == "assistant" else "user"
        contents.append({"role": role, "parts": [{"text": _sanitize_text(turn.content)}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent?alt=sse"
    with requests.post(
        url,
        headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
        json={
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {
                "temperature": 0.5,
                "maxOutputTokens": MAX_OUTPUT_TOKENS,
            },
        },
        stream=True,
        timeout=LLM_TIMEOUT_SEC,
    ) as resp:
        if resp.status_code == 429:
            raise HTTPException(status_code=429, detail="AI provider rate limit reached. Please try again shortly.")
        if resp.status_code in (401, 403):
            raise HTTPException(status_code=503, detail="Gufran AI service credentials are invalid on the server.")
        if not resp.ok:
            raise HTTPException(status_code=502, detail="Unable to stream response right now.")

        for raw_line in resp.iter_lines(decode_unicode=True):
            if not raw_line or not raw_line.startswith("data:"):
                continue
            payload_str = raw_line[5:].strip()
            if not payload_str or payload_str == "[DONE]":
                continue
            try:
                chunk = json.loads(payload_str)
            except json.JSONDecodeError:
                continue
            candidates = chunk.get("candidates") or []
            if candidates:
                parts = (candidates[0].get("content") or {}).get("parts") or []
                delta = "".join(p.get("text", "") for p in parts)
                if delta:
                    yield {"delta": delta}
            if chunk.get("usageMetadata"):
                yield {"usage": chunk["usageMetadata"]}


def _stream_openai_sync(
    api_key: str,
    message: str,
    history: List[ChatTurn],
    system_prompt: str,
):
    model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
    msgs = [{"role": "system", "content": system_prompt}]
    for turn in history[-8:]:
        msgs.append({"role": turn.role, "content": _sanitize_text(turn.content)})
    msgs.append({"role": "user", "content": message})

    with requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json={
            "model": model,
            "messages": msgs,
            "temperature": 0.5,
            "max_tokens": MAX_OUTPUT_TOKENS,
            "stream": True,
        },
        stream=True,
        timeout=LLM_TIMEOUT_SEC,
    ) as resp:
        if resp.status_code == 429:
            raise HTTPException(status_code=429, detail="AI provider rate limit reached. Please try again shortly.")
        if resp.status_code in (401, 403):
            raise HTTPException(status_code=503, detail="Gufran AI service credentials are invalid on the server.")
        if not resp.ok:
            raise HTTPException(status_code=502, detail="Unable to stream response right now.")

        for raw_line in resp.iter_lines(decode_unicode=True):
            if not raw_line or not raw_line.startswith("data:"):
                continue
            payload_str = raw_line[5:].strip()
            if payload_str == "[DONE]":
                break
            try:
                chunk = json.loads(payload_str)
            except json.JSONDecodeError:
                continue
            delta = (chunk.get("choices") or [{}])[0].get("delta", {}).get("content")
            if delta:
                yield {"delta": delta}


@api_router.get("/chat/health")
async def chat_health():
    gemini_configured = bool(os.environ.get("GEMINI_API_KEY", "").strip())
    openai_configured = bool(os.environ.get("OPENAI_API_KEY", "").strip())
    kb_stats = get_knowledge_stats()
    return {
        "ok": gemini_configured or openai_configured,
        "service": "gufran-ai",
        "providerConfigured": gemini_configured or openai_configured,
        "knowledge": kb_stats,
    }


@api_router.post("/chat")
async def chat_endpoint(payload: ChatRequest, request: Request):
    started = time.monotonic()
    client_ip = _client_ip_from_request(request)
    _check_rate_limit(client_ip)

    cleaned = _sanitize_text(payload.message)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    provider, api_key = _select_provider()
    history_texts = [t.content for t in payload.history if t.role == "user"]
    system_prompt = build_server_system_prompt(cleaned, history_texts=history_texts)

    if provider == "openai":
        reply, usage = await asyncio.to_thread(
            _call_openai_sync, api_key, cleaned, payload.history, system_prompt
        )
    else:
        reply, usage = await asyncio.to_thread(
            _call_gemini_sync, api_key, cleaned, payload.history, system_prompt
        )

    latency_ms = int((time.monotonic() - started) * 1000)
    logger.info(
        "chat_success provider=%s latency_ms=%d history_turns=%d usage=%s",
        provider,
        latency_ms,
        len(payload.history),
        bool(usage),
    )
    return {"reply": reply, "latencyMs": latency_ms, "usage": usage}


@api_router.post("/chat/stream")
async def chat_stream_endpoint(payload: ChatRequest, request: Request):
    started = time.monotonic()
    client_ip = _client_ip_from_request(request)
    _check_rate_limit(client_ip)

    cleaned = _sanitize_text(payload.message)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    provider, api_key = _select_provider()
    history_texts = [t.content for t in payload.history if t.role == "user"]
    system_prompt = build_server_system_prompt(cleaned, history_texts=history_texts)

    async def event_generator() -> AsyncGenerator[str, None]:
        usage_meta = {}
        try:
            gen = (
                _stream_openai_sync(api_key, cleaned, payload.history, system_prompt)
                if provider == "openai"
                else _stream_gemini_sync(api_key, cleaned, payload.history, system_prompt)
            )
            for item in gen:
                if "delta" in item:
                    yield f"data: {json.dumps({'delta': item['delta']})}\n\n"
                    await asyncio.sleep(0)
                if "usage" in item:
                    usage_meta = item["usage"]
            latency_ms = int((time.monotonic() - started) * 1000)
            logger.info("chat_stream_success provider=%s latency_ms=%d", provider, latency_ms)
            yield f"data: {json.dumps({'done': True, 'latencyMs': latency_ms, 'usage': usage_meta})}\n\n"
        except HTTPException as exc:
            yield f"data: {json.dumps({'error': exc.detail})}\n\n"
        except Exception as exc:
            logger.warning("chat_stream_error provider=%s err=%s", provider, type(exc).__name__)
            yield f"data: {json.dumps({'error': 'Unable to complete response right now. Please try again.'})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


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
    if payload.website and payload.website.strip():
        return {"ok": True, "message": "Thanks for reaching out!"}

    client_ip = _client_ip_from_request(request)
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

    resp = await asyncio.to_thread(
        requests.post,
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
        logger.error("Resend delivery failed (%s)", resp.status_code)
        raise HTTPException(
            status_code=502,
            detail="Unable to deliver message via Resend right now. Please try again later.",
        )

    return {"ok": True, "message": "Thanks for reaching out! Your message has been sent."}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    if client is not None:
        client.close()
