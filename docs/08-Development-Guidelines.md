# Microcosm Development Guidelines

Version: 1.0 Draft  
Status: Engineering Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines how Microcosm should be built. It exists to keep the codebase maintainable as the product grows across frontend, Node.js backend, Python AI services, databases, storage, and background jobs.

---

## 2. Engineering Philosophy

Microcosm is not a college project. It should be built like a product that may eventually support real users.

Core question:

> If this had 100,000 users, would we still build it this way?

The MVP can be simple, but the architecture should not be careless.

---

## 3. Repository Direction

Recommended structure:

```text
microcosm/
  docs/
  client/
  server/
  ai-service/
```

### client

React + TypeScript app.

### server

Node.js product backend.

### ai-service

Python FastAPI AI/RAG service.

---

## 4. Node.js Backend Guidelines

Use modular architecture.

```text
server/src/
  config/
  shared/
  modules/
    auth/
    users/
    workspaces/
    notebooks/
    sections/
    pages/
    upload/
    search/
    ai/
```

Rules:

- Controllers stay thin.
- Services own business logic.
- Validation happens before service calls.
- Use centralized error handling.
- Use consistent response format.
- Do not call Gemini directly from Node feature modules.
- Do not expose internal Python endpoints publicly.

---

## 5. Python AI Service Guidelines

```text
ai-service/app/
  api/
  services/
  providers/
  prompts/
  schemas/
  workers/
```

Rules:

- Keep provider code isolated.
- Keep prompts versioned.
- Keep RAG pipeline testable.
- Do not own product permissions in Python.
- Trust Node for user auth, but still validate internal service token.
- Return normalized AI responses.

---

## 6. Frontend Guidelines

- Use TypeScript.
- Use TanStack Query for server state.
- Keep UI state separate from server state.
- Keep feature modules organized.
- Build reusable shared components carefully.
- Use Tiptap extensions instead of editor hacks.
- Avoid excessive global state.

---

## 7. API Guidelines

- Prefix public routes with /api/v1.
- Use nouns for resources.
- Use HTTP status codes correctly.
- Validate request payloads.
- Include error codes.
- Keep API responses stable.

---

## 8. Auth Guidelines

Recommended approach:

- Short-lived access token
- Refresh token in HTTP-only secure cookie
- No access tokens in localStorage
- Passwords hashed with strong hashing
- Logout revokes refresh token

Add CSRF protection when cookie-based flows are finalized.

---

## 9. AI Guidelines

- Always separate user content from AI-derived data.
- Always store embedding model version.
- Always scope retrieval by workspaceId.
- Ask model to cite sources when using notes.
- Make insufficient context explicit.
- Log AI provider failures.
- Design for retry/fallback later.

---

## 10. Background Job Guidelines

Background jobs should eventually handle slow tasks:

- Embeddings
- OCR
- PDF parsing
- AI summaries
- Thumbnail generation
- Knowledge graph extraction

Do not block user requests for long-running AI processing.

---

## 11. Environment Variables

Never hardcode secrets.

Expected env groups:

- App config
- MongoDB URI
- JWT secrets
- Refresh token secret
- Cloudinary credentials
- Python service URL
- Internal service token
- Qdrant URL/API key
- Gemini API key
- Redis URL later

---

## 12. Testing Direction

V1 minimum:

- Backend service unit tests for critical logic
- API integration tests for auth and page flows
- Python tests for chunking and prompt building
- Frontend smoke tests later

Future:

- E2E tests for core user journey
- AI evaluation tests for RAG quality

---

## 13. Git Guidelines

- Keep commits focused.
- Avoid unrelated refactors.
- Document major architecture changes in engineering decisions.
- Do not commit .env files.
- Keep generated files out of git unless intentionally tracked.

---

## 14. Definition of Done

A feature is done when:

- It works for the intended user flow.
- It handles errors gracefully.
- It respects permissions.
- It follows module boundaries.
- It has basic validation.
- It updates docs if architecture or product behavior changes.
