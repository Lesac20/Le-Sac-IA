from __future__ import annotations

import json
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import uuid4

import jwt
from fastapi import Depends, FastAPI, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pwdlib import PasswordHash
from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, create_engine, select
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

APP_VERSION = "0.4.0-dev"
JWT_SECRET = os.getenv("JWT_SECRET", "")
if len(JWT_SECRET) < 32:
    raise RuntimeError("JWT_SECRET must be set to a random secret of at least 32 characters.")

DATABASE_URL = os.getenv("DATABASE_URL", "")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL must point to a private PostgreSQL database.")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"
COOKIE_NAME = "lesac_session"
TOKEN_TTL_HOURS = 24 * 7
password_hasher = PasswordHash.recommended()

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class Account(Base):
    __tablename__ = "accounts"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    identifier: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(Text)
    pseudonym: Mapped[str] = mapped_column(String(24), unique=True, index=True)
    email: Mapped[str | None] = mapped_column(String(254), unique=True, nullable=True)
    email_verified: Mapped[bool] = mapped_column(default=False)
    security_email_opt_in: Mapped[bool] = mapped_column(default=False)
    newsletter_opt_in: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Conversation(Base):
    __tablename__ = "conversations"
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    account_id: Mapped[str] = mapped_column(ForeignKey("accounts.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(160), default="Nouvelle conversation")
    payload: Mapped[dict[str, Any]] = mapped_column(JSONB().with_variant(Text(), "sqlite"))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class RegisterInput(BaseModel):
    identifier: str = Field(min_length=3, max_length=32, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=12, max_length=128)
    pseudonym: str = Field(min_length=2, max_length=24)
    email: EmailStr | None = None
    security_email_opt_in: bool = False
    newsletter_opt_in: bool = False


class LoginInput(BaseModel):
    identifier: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=1, max_length=128)


class PreferencesInput(BaseModel):
    email: EmailStr | None = None
    security_email_opt_in: bool = False
    newsletter_opt_in: bool = False


class ConversationInput(BaseModel):
    title: str = Field(default="Nouvelle conversation", max_length=160)
    payload: dict[str, Any]


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_token(account_id: str) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {"sub": account_id, "iat": now, "exp": now + timedelta(hours=TOKEN_TTL_HOURS)},
        JWT_SECRET,
        algorithm="HS256",
    )


def set_session_cookie(response: Response, account_id: str) -> None:
    response.set_cookie(
        COOKIE_NAME,
        create_token(account_id),
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="none",
        max_age=TOKEN_TTL_HOURS * 3600,
        path="/",
    )


def current_account(request: Request, db: Session = Depends(get_db)) -> Account:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Connexion requise.")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        account_id = payload.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Session invalide ou expirée.")
    account = db.get(Account, account_id)
    if not account:
        raise HTTPException(status_code=401, detail="Compte introuvable.")
    return account


def public_account(account: Account) -> dict[str, Any]:
    return {
        "id": account.id,
        "pseudonym": account.pseudonym,
        "email": account.email,
        "email_verified": account.email_verified,
        "security_email_opt_in": account.security_email_opt_in,
        "newsletter_opt_in": account.newsletter_opt_in,
        "created_at": account.created_at.isoformat(),
    }


def validate_pseudonym(value: str) -> str:
    value = value.strip()
    if not re.fullmatch(r"[\w .-]{2,24}", value, flags=re.UNICODE):
        raise HTTPException(status_code=422, detail="Pseudonyme invalide.")
    return value


origins = [x.strip() for x in os.getenv("FRONTEND_ORIGINS", "https://lesac20.github.io").split(",") if x.strip()]
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="Le Sac API", version=APP_VERSION)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def check_browser_origin(request: Request, call_next):
    # Every state-changing request must come from an explicitly trusted
    # browser origin. Missing Origin is rejected as well, rather than silently
    # bypassing the check.
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")
        if not origin or origin not in origins:
            return Response("Origin absente ou non autorisée.", status_code=403)
    return await call_next(request)


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health():
    return {"ok": True, "service": "Le Sac API", "version": APP_VERSION}


@app.post("/v1/auth/register", status_code=201)
@limiter.limit("3/hour")
def register(data: RegisterInput, request: Request, response: Response, db: Session = Depends(get_db)):
    identifier = data.identifier.strip().lower()
    pseudonym = validate_pseudonym(data.pseudonym)
    email = str(data.email).lower() if data.email else None
    if data.email is None and (data.security_email_opt_in or data.newsletter_opt_in):
        raise HTTPException(status_code=422, detail="Une adresse e-mail est nécessaire pour activer ces options.")
    if db.scalar(select(Account).where(Account.identifier == identifier)):
        raise HTTPException(status_code=409, detail="Cet identifiant est déjà utilisé.")
    if db.scalar(select(Account).where(Account.pseudonym == pseudonym)):
        raise HTTPException(status_code=409, detail="Ce pseudonyme est déjà utilisé.")
    if email and db.scalar(select(Account).where(Account.email == email)):
        raise HTTPException(status_code=409, detail="Cette adresse e-mail est déjà associée à un compte.")
    account = Account(
        identifier=identifier,
        password_hash=password_hasher.hash(data.password),
        pseudonym=pseudonym,
        email=email,
        security_email_opt_in=data.security_email_opt_in,
        newsletter_opt_in=data.newsletter_opt_in,
    )
    db.add(account)
    db.commit()
    db.refresh(account)
    set_session_cookie(response, account.id)
    return {"account": public_account(account)}


@app.post("/v1/auth/login")
@limiter.limit("5/minute")
def login(data: LoginInput, request: Request, response: Response, db: Session = Depends(get_db)):
    identifier = data.identifier.strip().lower()
    account = db.scalar(select(Account).where(Account.identifier == identifier))
    if not account or not password_hasher.verify(data.password, account.password_hash):
        raise HTTPException(status_code=401, detail="Identifiant ou mot de passe incorrect.")
    set_session_cookie(response, account.id)
    return {"account": public_account(account)}


@app.post("/v1/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/", httponly=True, secure=COOKIE_SECURE, samesite="none")
    return {"ok": True}


@app.get("/v1/auth/me")
def me(account: Account = Depends(current_account)):
    return {"account": public_account(account)}


@app.put("/v1/account/preferences")
def update_preferences(data: PreferencesInput, account: Account = Depends(current_account), db: Session = Depends(get_db)):
    email = str(data.email).lower() if data.email else None
    if email and email != account.email:
        duplicate = db.scalar(select(Account).where(Account.email == email, Account.id != account.id))
        if duplicate:
            raise HTTPException(status_code=409, detail="Cette adresse e-mail est déjà associée à un compte.")
        account.email = email
        account.email_verified = False
    elif email is None:
        account.email = None
        account.email_verified = False
    if email is None and (data.security_email_opt_in or data.newsletter_opt_in):
        raise HTTPException(status_code=422, detail="Ajoute une adresse e-mail avant d'activer ces options.")
    account.security_email_opt_in = data.security_email_opt_in
    account.newsletter_opt_in = data.newsletter_opt_in
    db.commit()
    db.refresh(account)
    return {"account": public_account(account)}


@app.get("/v1/conversations")
def list_conversations(account: Account = Depends(current_account), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Conversation).where(Conversation.account_id == account.id).order_by(Conversation.updated_at.desc())
    ).all()
    return {"conversations": [{"id": x.id, "title": x.title, "updated_at": x.updated_at.isoformat()} for x in rows]}


@app.put("/v1/conversations/{conversation_id}")
def save_conversation(
    conversation_id: str,
    data: ConversationInput,
    account: Account = Depends(current_account),
    db: Session = Depends(get_db),
):
    payload_size = len(json.dumps(data.payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    if payload_size > 1_000_000:
        raise HTTPException(status_code=413, detail="Conversation trop volumineuse (maximum 1 Mo).")
    row = db.get(Conversation, conversation_id)
    if row and row.account_id != account.id:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")
    if row:
        row.title = data.title
        row.payload = data.payload
        row.updated_at = datetime.now(timezone.utc)
    else:
        row = Conversation(
            id=conversation_id,
            account_id=account.id,
            title=data.title,
            payload=data.payload,
            updated_at=datetime.now(timezone.utc),
        )
        db.add(row)
    db.commit()
    return {"ok": True, "id": row.id}


@app.get("/v1/conversations/{conversation_id}")
def get_conversation(conversation_id: str, account: Account = Depends(current_account), db: Session = Depends(get_db)):
    row = db.get(Conversation, conversation_id)
    if not row or row.account_id != account.id:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")
    return {"id": row.id, "title": row.title, "payload": row.payload, "updated_at": row.updated_at.isoformat()}


@app.delete("/v1/conversations/{conversation_id}")
def delete_conversation(conversation_id: str, account: Account = Depends(current_account), db: Session = Depends(get_db)):
    row = db.get(Conversation, conversation_id)
    if not row or row.account_id != account.id:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")
    db.delete(row)
    db.commit()
    return {"ok": True}
