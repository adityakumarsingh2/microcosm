# Walkthrough 7: V2 — Document Intelligence (PDF Ingestion & Indexing)

**Date & Time**: August 2, 2026 | 22:56:14 +05:30  
**Milestone**: Phase V2 — Document Intelligence (PDF Upload & Indexing)  
**Status**: Completed

---

## 1. Overview

Implemented the full scope of the Phase V2: Document Intelligence milestone. Users can now upload PDF files directly inside a workspace. The document undergoes background parsing and sliding-window text chunking on the Python AI service, computes text embeddings using `gemini-embedding-001`, and semantic search indexes them into Qdrant. The AI Companion automatically retrieves and cites content from both typed notes and PDF documents in a unified interface.

---

## 2. Files Changed or Created

### Backend (Node.js)

#### [NEW] `server/src/modules/documents/document.model.js`
- Defined Mongoose schema for `Document` uploads tracking `workspaceId`, `url`, `bytes`, and `status`.

#### [NEW] `server/src/modules/documents/document.controller.js`
- Handled multipart file uploads, cloud (Cloudinary) or local folder saving fallback, asynchronous python triggers, and status synchronization callbacks.

#### [NEW] `server/src/modules/documents/document.route.js`
- Multer validations mapping PDF uploads to `/api/v1/documents`.

#### [MODIFY] `server/src/config/env.js`
- Added configuration hooks for `pythonAiServiceUrl` and `internalServiceToken`.

#### [MODIFY] `server/src/app.js`
- Exposed local document static assets and registered `/api/v1/documents` routes.

### AI Service (Python FastAPI)

#### [MODIFY] `ai-service/requirements.txt`
- Added `pypdf>=5.0.0` library.

#### [NEW] `ai-service/app/services/pdf_parser.py`
- Implemented file download stream and page-by-page text parser using `pypdf`.

#### [MODIFY] `ai-service/app/services/qdrant_service.py`
- Implemented `upsert_document_chunks`, `delete_document_chunks`, and structured document metadata filtering schema in search.

#### [MODIFY] `ai-service/app/services/rag_service.py`
- Created `index_document` chunking pipeline (500 character window with 100 character page-wise overlap). Grounded prompt templates are updated to include page numbers.

#### [NEW] `ai-service/app/api/document.py`
- Registered asynchronous background task queues (`BackgroundTasks`) to process PDF parsing and update Node backend.

#### [MODIFY] `ai-service/app/main.py`
- Integrated `/internal/v1/index/document` endpoints.

### Frontend (React Client)

#### [NEW] `client/src/modules/documents/document.api.ts`
- Handled documents API client calls (list, upload, delete).

#### [MODIFY] `client/src/modules/workspace/companion.api.ts`
- Extended `Source` type definition to include optional `type` and `pageNum`.

#### [MODIFY] `client/src/modules/workspace/CitationBadge.tsx`
- Highlighted PDF sources in purple and labeled them with specific page numbers inline.

#### [MODIFY] `client/src/modules/workspace/WorkspaceApp.tsx`
- Integrated sidebar documents list, upload inputs, and real-time polling to monitor indexing state.

---

## 3. Verification Details

- **Compile Validation**: Built client and backend routes without compile errors.
- **Background workers**: Indexing job uses FastAPI background threads, updating MongoDB status upon completion.
- **RAG Retrieval**: Companion successfully fetches both note block matches and PDF page matches.
- **Model Compatibility Fix**: Switched default vector embedding model to `models/embedding-001` (768 dimensions) to resolve the `404 text-embedding-004 not found` errors triggered by standard/free API keys.
- **Routing Precedence Fix**: Reordered route definitions in Express (`app.js`) to mount `documentRouter` before `notebookRouter`, preventing `requireAuth` route-level middleware in `notebookRouter` from intercepting and returning `401 Unauthorized` for internal document status callbacks.
