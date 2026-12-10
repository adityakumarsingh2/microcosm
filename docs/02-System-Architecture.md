# Microcosm System Architecture

Version: 1.0 Draft  
Status: Architecture Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines the high-level technical architecture for Microcosm: an AI-native Knowledge Operating System where users capture notes, organize them into workspaces, and ask AI questions grounded in their own knowledge.

The architecture must support a focused V1 while keeping a path open for PDFs, OCR, knowledge graphs, background workers, real-time collaboration, and AI Companion workflows.

---

## 2. Architecture Principle

Microcosm uses a hybrid product + AI architecture.

> Node.js runs Microcosm as a product. Python powers Microcosm as an AI system.

Node.js owns product concerns. Python owns AI concerns.

---

## 3. High-Level Architecture

```text
React + TypeScript + Tiptap
        |
        | HTTPS
        v
Node.js Product Backend
Express initially
        |
        +--> MongoDB Atlas
        |    App source of truth
        |
        +--> Cloudinary
        |    V1 image storage
        |
        +--> Python FastAPI AI Service
        |        |
        |        +--> Qdrant
        |        +--> Gemini
        |        +--> OCR/PDF tools later
        |
        +--> Redis + BullMQ later
             Background jobs
```

The frontend should generally communicate only with the Node.js backend. Python is an internal service called by Node after authentication and authorization checks.

---

## 4. System Responsibilities

### Frontend

- React application shell
- Tiptap editor
- Workspace and notebook navigation
- AI Companion UI
- Search UI
- Auth flows
- TanStack Query for server state

### Node.js Product Backend

- Authentication
- Refresh token flow
- User management
- Workspace permissions
- Notebooks, sections, pages, blocks
- Chat session ownership
- Product API versioning
- Upload coordination
- Calling Python internal AI APIs
- Returning normalized responses to frontend

### Python AI Service

- RAG pipeline
- Embedding generation
- Chunking
- Prompt building
- AI Companion orchestration
- LLM provider wrappers
- Semantic retrieval
- OCR later
- PDF parsing later
- Summaries later

### MongoDB Atlas

- Source of truth for product data
- Users, workspaces, notebooks, sections, pages, blocks
- Chat sessions and messages
- File metadata
- Knowledge layer metadata references

### Qdrant

- Vector embeddings
- Similarity search
- Chunk vector metadata
- Workspace/notebook/page scoping

### Cloudinary

- V1 image uploads
- Image URLs
- Transformations and thumbnails

### Redis + BullMQ

Future queue system for:

- Embedding jobs
- Re-embedding after page edits
- OCR jobs
- PDF processing
- Thumbnail generation
- AI summaries
- Knowledge graph extraction

---

## 5. Request Flow: Save Page

```text
User edits page
  -> Frontend sends blocks to Node
  -> Node validates ownership
  -> Node saves page blocks to MongoDB
  -> Node schedules embedding job later
  -> Node returns saved page
```

In early V1, embedding may be triggered synchronously for simplicity, but the architecture should move toward background processing.

---

## 6. Request Flow: Ask AI

```text
User asks question
  -> Frontend sends request to Node
  -> Node authenticates user
  -> Node validates workspace/notebook access
  -> Node calls Python /internal/ai/chat
  -> Python embeds query
  -> Python searches Qdrant
  -> Python builds prompt with sources
  -> Python calls Gemini
  -> Python returns answer + citations
  -> Node stores chat message
  -> Node returns response to frontend
```

---

## 7. Deployment Architecture

Recommended V1 deployment:

```text
Frontend: Vercel
Node Backend: Render or Railway
Python AI Service: Render or Railway
MongoDB: MongoDB Atlas
Vector DB: Qdrant Cloud
Images: Cloudinary
```

Future scaling path:

```text
Docker
  -> Container orchestration
  -> Kubernetes if needed
  -> AWS/GCP production infrastructure
```

---

## 8. Security Boundaries

- Frontend never receives Gemini API keys.
- Frontend should not call Python directly.
- Node validates user and workspace permissions.
- Python internal endpoints should require service-token authentication.
- Uploaded files should be scoped to owners/workspaces.
- User notes must not be used for global model training without explicit opt-in.

---

## 9. Scalability Direction

V1 can start simple, but the system must evolve toward:

- Background jobs for AI processing
- Independent scaling of Node and Python
- Redis-based queues
- Streaming AI responses
- Workspace-level vector filtering
- Observability across services
- Cost tracking for AI calls

---

## 10. Open Decisions

- Express vs NestJS after MVP
- MongoDB only vs PostgreSQL for future relational constraints
- Qdrant Cloud vs self-hosted Qdrant
- Cloudinary long-term vs S3/Supabase Storage for PDFs
- Synchronous embeddings in early MVP vs queue-first implementation
