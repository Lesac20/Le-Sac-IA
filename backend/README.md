# Le Sac API — v0.4.0 (development)

This is the private-data backend foundation for the planned v0.4.0 account system. It is not production-ready yet and is not connected to the public GitHub Pages interface.

## Included in this first development pass

- Registration with a private identifier, password and public pseudonym.
- Optional email address.
- Separate opt-ins for account/security emails and the feature newsletter.
- Argon2 password hashing (passwords are never stored in plain text).
- Signed, HTTP-only session cookie.
- Rate limits on registration and login.
- Authenticated conversation storage, scoped to the signed-in account.
- Ownership checks when reading, updating or deleting conversations.

## Required hosting configuration

Use a private PostgreSQL database and set these environment variables in the backend host:

- `DATABASE_URL`: private PostgreSQL connection URL.
- `JWT_SECRET`: a random secret of at least 32 characters.
- `FRONTEND_ORIGINS`: comma-separated allowed browser origins, including `https://lesac20.github.io`.
- `COOKIE_SECURE=true`: required for HTTPS deployment.
- `ADMIN_EMAIL`: reserved for future administrator notifications; this first API does not send email.

Never commit real secrets, database URLs, passwords, private conversations or a real `.env` file to GitHub.

## Run locally

Python 3.11+ is recommended.

```bash
pip install -r backend/requirements.txt
export DATABASE_URL='postgresql+psycopg://USER:PASSWORD@HOST:5432/lesac'
export JWT_SECRET='replace-with-a-long-random-secret-of-at-least-32-characters'
export FRONTEND_ORIGINS='http://localhost:8000,https://lesac20.github.io'
export COOKIE_SECURE=false
uvicorn backend.main:app --reload
```

The API health check is `GET /health`. Interactive API documentation is available at `/docs` while the server is running.

## Endpoints

- `POST /v1/auth/register`
- `POST /v1/auth/login`
- `POST /v1/auth/logout`
- `GET /v1/auth/me`
- `PUT /v1/account/preferences`
- `GET /v1/conversations`
- `GET /v1/conversations/{conversation_id}`
- `PUT /v1/conversations/{conversation_id}`
- `DELETE /v1/conversations/{conversation_id}`

## Not implemented yet

- Email verification, password recovery and actual email delivery.
- Administrator weekly Add-on Vote report.
- Recommendation submissions, moderation and voting.
- Synchronisation automatique des conversations depuis l'interface web (non implémentée).
- Database migrations, account deletion/export workflow, audit log and production monitoring.

The email preferences are stored, but no email is sent in this development build. Do not present them as active delivery features until the mail provider and verification flows are implemented and tested.

## Security notes

The API requires an explicit secret and PostgreSQL URL at startup; there are no insecure default credentials. Passwords are hashed with Argon2. Session cookies are HTTP-only, Secure in production, and use SameSite=None because the GitHub Pages frontend and API host are separate origins. Every state-changing request (POST/PUT/PATCH/DELETE) must include an Origin header that exactly matches the configured allowlist; missing and untrusted origins are rejected. This is a useful browser-origin defense, but it does not replace a full CSRF strategy and security review.

Before public launch, add CSRF token protection, email verification, password reset, database migrations, automated security tests, backup/restore procedures and a privacy policy. Do not use real user data during development.
