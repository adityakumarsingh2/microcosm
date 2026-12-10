# Walkthrough 3: RAG Vector Indexing Milestone

**Date & Time**: July 26, 2026 | 23:56:12 +05:30  
**Milestone**: Phase 6 — RAG & Qdrant Vector Indexing  
**Status**: Completed

---

## 1. Overview

In this milestone we gave Microcosm's AI a persistent, searchable memory. The system now automatically indexes every saved page's text content into a Qdrant vector database. When a user asks the AI Companion a question, it performs a semantic search over their own notes, retrieves the most relevant passages, and returns a grounded answer with clickable source citations pointing back to the exact pages.

---

## 2. Files Created & Modified

### Backend — Python AI Service

#### [MODIFY] `ai-service/requirements.txt`
- Added `qdrant-client>=1.9.0` dependency.

#### [NEW] `ai-service/app/schemas/__init__.py`
- Created `ChunkItem` dataclass used across services.

#### [NEW] `ai-service/app/schemas/indexing.py`
- Pydantic schemas: `BlockItem`, `IndexPageRequest`, `IndexPageResponse`.

#### [NEW] `ai-service/app/schemas/chat.py`
- Pydantic schemas: `ChatRequest` (with `workspaceId`, `scope`, `notebookId`, `pageId`), `Source`, `ChatResponse` (with `sources[]`).

#### [NEW] `ai-service/app/services/chunking_service.py`
- Converts page blocks into semantic text chunks.
- Skips image blocks; uses headings as context anchors.
- Groups adjacent paragraphs to target ~600 character chunks.
- Preserves `blockIds` for citation tracing.

#### [NEW] `ai-service/app/services/embedding_service.py`
- Uses Gemini `models/gemini-embedding-001` (dimension 768).
- `embed_text()` for document indexing, `embed_query()` for retrieval with correct `task_type`.
- `embed_batch()` for sequential batch embedding.

#### [NEW] `ai-service/app/services/qdrant_service.py`
- Initializes Qdrant client from `QDRANT_URL` / `QDRANT_API_KEY`.
- `ensure_collection()`: Creates `microcosm_notes` collection on startup if missing.
- `upsert_chunks()`: Stores vectors with full payload (workspaceId, pageId, pageTitle, text, blockIds).
- `delete_page_chunks()`: Removes old vectors before re-indexing a page.
- `search()`: Semantic search filtered by `workspaceId` (optionally by `notebookId` or `pageId`).

#### [NEW] `ai-service/app/services/rag_service.py`
- Orchestrates ingestion: `index_page()` → chunk → embed → upsert.
- Orchestrates retrieval: `retrieve_context()` → embed query → search Qdrant.
- `build_grounded_prompt()`: Constructs a structured system prompt with context chunks for grounded Gemini generation.

#### [MODIFY] `ai-service/app/services/gemini.py`
- Added `generate_with_context()` method for RAG-aware generation.
- Updated model name to `gemini-2.0-flash-lite`.

#### [NEW] `ai-service/app/api/index.py`
- Exposes `POST /internal/v1/index/page`.
- Validates internal token, calls `rag_service.index_page()`, returns `IndexPageResponse`.
- Returns 503 if Qdrant is not configured.

#### [MODIFY] `ai-service/app/api/chat.py`
- Fully upgraded to RAG-aware chat.
- If `workspaceId` is provided and Qdrant is configured → retrieve context → grounded Gemini answer → deduplicated `Source[]` citations.
- Falls back to bare Gemini if Qdrant is unavailable or retrieval fails.

#### [MODIFY] `ai-service/app/main.py`
- Registered `index_router` at `/internal/v1/index`.
- Added `lifespan` context manager to call `qdrant_service.ensure_collection()` on startup.
- Added structured logging.

---

### Backend — Node.js Server

#### [NEW] `server/src/modules/knowledge/knowledge.service.js`
- `indexPage(page, notebookId, sectionId)`: Serializes page blocks and POSTs to `/internal/v1/index/page`.
- `triggerIndexIfNeeded(page)`: Only calls indexing when `knowledgeStatus === "pending"`; updates status to `indexed` or `failed` in MongoDB.
- Fire-and-forget — never blocks the API response to the user.

#### [MODIFY] `server/src/modules/pages/page.service.js`
- Imports `triggerIndexIfNeeded` from `knowledge.service.js`.
- After `create()` and `update()` saves, calls `triggerIndexIfNeeded(page)` as a non-blocking background task.

#### [MODIFY] `server/src/modules/companion/companion.controller.js`
- Accepts `workspaceId`, `scope`, `notebookId`, and `pageId` in the request body.
- Passes all scope fields to the Python `/internal/v1/chat` endpoint.
- Returns `sources[]` from the Python response back to the frontend.

---

### Frontend

#### [MODIFY] `client/src/modules/workspace/companion.api.ts`
- Replaced simple `chatWithCompanion(token, prompt)` signature with `chatWithCompanion(options: CompanionChatOptions)`.
- Exported `Source` type and `CompanionChatOptions` interface.
- Response type now includes `sources: Source[]`.

#### [NEW] `client/src/modules/workspace/CitationBadge.tsx`
- Renders a styled clickable badge with a numbered circle and page title.
- Shows a floating tooltip with snippet text on hover.
- Accepts optional `onNavigate(pageId)` callback.

#### [MODIFY] `client/src/modules/workspace/WorkspaceApp.tsx`
- Imported `CitationBadge` and `Source` type.
- Upgraded `chatHistory` state to include optional `sources?: Source[]`.
- Upgraded `chatMutation` to pass `workspaceId` and `scope` using the new companion API signature.
- AI chat bubbles now render `CitationBadge` list below the markdown response when sources are present.

#### [MODIFY] `client/src/styles/index.css`
- Added complete citation badge component styles (`.citation-list`, `.citation-badge`, `.citation-tooltip`, `.citation-snippet`, `.citation-page-label`).
- Added knowledge status badge styles (`.knowledge-status-badge.indexed`, `.pending`, `.not_indexed`, `.failed`).

---

## 3. Environment Variables Required

Add to `ai-service/.env`:
```env
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key
```

> **Local alternative**: Run Qdrant via Docker: `docker run -p 6333:6333 qdrant/qdrant` and set `QDRANT_URL=http://localhost:6333`.

---

## 4. Verification & Validation

- **Startup Check**: AI service logs `Qdrant collection ready` on boot if credentials are set.
- **Indexing Check**: After saving a page, `knowledgeStatus` in MongoDB transitions from `pending` → `indexed`.
- **Vector Check**: New points appear in the `microcosm_notes` collection in the Qdrant dashboard.
- **RAG Answer Check**: Asking the AI Companion a question about indexed notes returns a grounded answer with source badges citing the correct page title.
- **Fallback Check**: If Qdrant is not configured, chat falls through to bare Gemini without errors.
