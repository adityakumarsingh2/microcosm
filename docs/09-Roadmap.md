# Microcosm Roadmap

Version: 1.0 Draft  
Status: Product Roadmap  
Date: July 20, 2026

---

## 1. Product North Star

Microcosm transforms personal knowledge into an intelligent, connected, searchable second brain that grows with the user.

---

## 2. MVP Goal

Validate the core loop:

```text
Write organized notes
  -> Save structured blocks
  -> Index notes
  -> Ask AI questions
  -> Receive source-grounded answers
```

---

## 3. Phase 0: Foundation

Deliverables:

- Product documentation suite
- Architecture decisions
- Repository setup
- Frontend/backend/AI service structure
- Environment strategy

Status: In progress

---

## 4. Phase 1: Product Backend Foundation

Features:

- Node.js Express backend
- MongoDB connection
- Auth system
- JWT + refresh token cookies
- User model
- Workspace model
- Basic error handling
- API response standard

Exit criteria:

- User can register, log in, refresh session, and access protected route.

---

## 5. Phase 2: Knowledge Hierarchy

Features:

- Workspace CRUD
- Notebook CRUD
- Section CRUD
- Page CRUD
- Page block storage

Exit criteria:

- User can create a workspace, notebook, section, page, and save blocks.

---

## 6. Phase 3: Frontend Shell

Features:

- React + TypeScript setup
- App layout
- Sidebar navigation
- Workspace/notebook tree
- Page view
- Auth screens
- TanStack Query setup

Exit criteria:

- User can navigate the main product structure in the browser.

---

## 7. Phase 4: Editor MVP

Features:

- Tiptap editor
- Paragraph/heading/code/checklist/quote blocks
- Save state
- Slash command basics
- Image insertion
- Cloudinary image upload

Exit criteria:

- User can write rich notes and insert images.

---

## 8. Phase 5: Python AI Service Foundation

Features:

- FastAPI service
- Internal service auth
- Gemini provider
- Prompt service
- Basic chat endpoint
- Node-to-Python internal call

Exit criteria:

- Node can call Python and receive an AI response.

---

## 9. Phase 6: Basic RAG

Features:

- Text extraction from blocks
- Chunking
- Embedding generation
- Qdrant storage
- Semantic retrieval
- AI answer with citations

Exit criteria:

- User can ask questions grounded in their notes.

---

## 10. Phase 7: AI Companion MVP

Features:

- Companion right sidebar
- Ask current page
- Ask notebook/workspace
- Source citations UI
- Chat history

Exit criteria:

- AI feels integrated into the note-taking workflow.

---

## 11. V2: Document Intelligence

Features:

- PDF upload
- PDF parsing
- Background jobs
- OCR for image blocks
- Document summaries
- Processing status UI

---

## 12. V3: Knowledge Discovery

Features:

- Related notes
- Automatic tags
- Entity extraction
- Knowledge graph backend
- Knowledge graph UI
- Cross-notebook connections

---

## 13. V4: Learning System

Features:

- Flashcards
- Quiz generation
- Revision reminders
- Spaced repetition
- Knowledge gap detection

---

## 14. V5: Agentic Knowledge OS

Features:

- Proactive AI Companion
- Daily learning brief
- Research workflows
- Multi-modal ingestion
- Project-aware memory
- Advanced agents

---

## 15. MVP Non-Goals

Do not build in MVP:

- Mobile app
- Real-time collaboration
- Public sharing
- Payments
- Knowledge graph UI
- OCR
- PDF RAG
- Flashcards
- Voice notes

These are roadmap features, not MVP requirements.
