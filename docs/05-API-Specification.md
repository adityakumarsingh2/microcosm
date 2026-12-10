# Microcosm API Specification

Version: 1.0 Draft  
Status: API Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines the API philosophy and initial endpoint surface for Microcosm. Public APIs are served by Node.js. Internal AI APIs are served by Python FastAPI and called by Node.

---

## 2. API Principles

- Use versioned APIs: /api/v1
- Keep response shapes consistent
- Keep controllers thin
- Validate all request bodies
- Never expose provider API keys
- Frontend calls Node.js, not Python
- Internal Node-to-Python APIs require service authentication

---

## 3. Standard Response Format

Success:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Message is required",
    "details": []
  }
}
```

---

## 4. Authentication APIs

### POST /api/v1/auth/register

Creates a user.

Request:

```json
{
  "name": "Aditya",
  "email": "aditya@example.com",
  "password": "secret"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "user": {},
    "accessToken": "..."
  }
}
```

Refresh token should be set as HTTP-only cookie.

### POST /api/v1/auth/login

### POST /api/v1/auth/refresh

### POST /api/v1/auth/logout

### GET /api/v1/auth/me

---

## 5. Workspace APIs

### GET /api/v1/workspaces

### POST /api/v1/workspaces

```json
{
  "name": "College",
  "description": "Study workspace"
}
```

### GET /api/v1/workspaces/:workspaceId

### PATCH /api/v1/workspaces/:workspaceId

### DELETE /api/v1/workspaces/:workspaceId

---

## 6. Notebook APIs

### GET /api/v1/workspaces/:workspaceId/notebooks

### POST /api/v1/workspaces/:workspaceId/notebooks

### PATCH /api/v1/notebooks/:notebookId

### DELETE /api/v1/notebooks/:notebookId

---

## 7. Section APIs

### GET /api/v1/notebooks/:notebookId/sections

### POST /api/v1/notebooks/:notebookId/sections

### PATCH /api/v1/sections/:sectionId

### DELETE /api/v1/sections/:sectionId

---

## 8. Page APIs

### GET /api/v1/sections/:sectionId/pages

### POST /api/v1/sections/:sectionId/pages

### GET /api/v1/pages/:pageId

### PATCH /api/v1/pages/:pageId

Request:

```json
{
  "title": "Deadlock",
  "blocks": [
    {
      "id": "block_1",
      "type": "paragraph",
      "content": "Deadlock occurs when...",
      "properties": {},
      "position": 1000
    }
  ]
}
```

### DELETE /api/v1/pages/:pageId

---

## 9. Upload APIs

### POST /api/v1/uploads/images/signature

Returns Cloudinary upload signature or upload configuration.

### POST /api/v1/uploads/images/complete

Stores uploaded image metadata as file asset.

---

## 10. Search APIs

### GET /api/v1/search?q=query&workspaceId=...

Keyword search over titles and text.

### POST /api/v1/search/semantic

Semantic search through Python AI service.

Request:

```json
{
  "workspaceId": "...",
  "query": "Where did I write about recursion?",
  "scope": {
    "type": "workspace"
  }
}
```

---

## 11. AI APIs: Public Node Surface

### POST /api/v1/ai/chat

Request:

```json
{
  "workspaceId": "...",
  "message": "Explain deadlock from my notes",
  "scope": {
    "type": "workspace",
    "notebookId": null,
    "pageId": null
  },
  "sessionId": null
}
```

Response:

```json
{
  "success": true,
  "data": {
    "answer": "...",
    "sessionId": "...",
    "sources": []
  }
}
```

### POST /api/v1/ai/summarize-page

Future.

---

## 12. Internal Python APIs

These are not public frontend APIs.

Base path:

```text
/internal/v1
```

All requests require an internal service token.

### POST /internal/v1/rag/index-page

Request from Node to Python.

```json
{
  "workspaceId": "...",
  "pageId": "...",
  "blocks": []
}
```

### POST /internal/v1/ai/chat

```json
{
  "workspaceId": "...",
  "userId": "...",
  "message": "...",
  "scope": {},
  "conversationHistory": []
}
```

### POST /internal/v1/rag/search

```json
{
  "workspaceId": "...",
  "query": "...",
  "topK": 5,
  "scope": {}
}
```

---

## 13. Status Codes

- 200 success
- 201 created
- 400 validation error
- 401 unauthenticated
- 403 forbidden
- 404 not found
- 409 conflict
- 429 rate limited
- 500 server error
- 503 AI provider unavailable

---

## 14. Future API Needs

- Streaming AI responses via SSE
- WebSocket collaboration
- Background job status endpoints
- PDF upload APIs
- OCR status APIs
- Knowledge graph APIs
- Workspace member APIs
