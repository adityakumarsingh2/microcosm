# Microcosm — AI-Native Knowledge Operating System

> A full-stack, block-based **Personal Knowledge Operating System** with an integrated **RAG-powered AI Companion**, structured workspace hierarchy, and a dark-first developer-inspired interface — built for capturing, organizing, retrieving, and growing personal knowledge.

---

## ✨ Overview

**Microcosm** is a three-tier full-stack web application combining a rich **Tiptap block editor**, a **MongoDB-backed workspace hierarchy** (`Workspace → Notebook → Section → Page`), **Cloudinary media storage**, and a dedicated **Python FastAPI Retrieval-Augmented Generation (RAG) microservice** powered by **Google Gemini** and **Qdrant**.

The platform is built around two tightly integrated systems:

1. **Block-Based Knowledge Workspace** — A dark-first, developer-inspired editor with stable per-block IDs (`data-block-id`), `/` slash commands, bubble & floating formatting menus, clipboard/toolbar image uploads with drag-to-resize, and debounced auto-save.
2. **RAG-Powered AI Companion** — Automatically chunks and embeds saved page blocks into **Qdrant** via **Gemini Embeddings** (`models/gemini-embedding-001`) and answers questions grounded in your notes using **Gemini** (`gemini-3.1-flash-lite`) with inline page-level source citations.

---

## 🗂️ Project Structure

```
Microcosm/
├── package.json                         # Root workspace scripts (dev:client, dev:server, dev:ai)
├── client/                              # Frontend — React 18 + TypeScript + Vite
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   └── src/
│       ├── main.tsx                     # App bootstrap + QueryClient + AuthProvider
│       ├── styles/
│       │   └── index.css                # Dark-first CSS design system (grid, glassmorphism, tokens)
│       ├── shared/
│       │   └── api/
│       │       └── api-client.ts        # Fetch wrapper with Bearer token + /auth/refresh retry
│       └── modules/
│           ├── app/
│           │   └── App.tsx              # React Router v6 routes (/login, /register, /app)
│           ├── auth/
│           │   ├── AuthPage.tsx         # Sign-in / registration UI
│           │   ├── AuthProvider.tsx     # Auth context + session refresh on mount
│           │   ├── ProtectedRoute.tsx   # Route guard for authenticated views
│           │   └── auth.api.ts          # Auth API client
│           ├── editor/
│           │   ├── MicrocosmEditor.tsx  # Tiptap editor, auto-save, BubbleMenu, FloatingMenu
│           │   ├── BlockIdExtension.ts  # Persistent data-block-id attribute across block nodes
│           │   ├── SlashCommandExtension.ts # "/" command trigger via @tiptap/suggestion + tippy.js
│           │   ├── SlashCommandMenu.tsx # Keyboard-navigable slash command palette
│           │   ├── ResizableImageExtension.ts # Custom Tiptap image node with persisted width
│           │   ├── ResizableImageComponent.tsx # Drag-handle (nwse-resize) image component
│           │   └── ImagePasteExtension.ts # Clipboard image paste -> Cloudinary / base64 fallback
│           ├── uploads/
│           │   └── uploads.api.ts       # Image upload API helper
│           └── workspace/
│               ├── WorkspaceApp.tsx     # Main 3-pane shell: sidebar, editor, AI Companion
│               ├── CitationBadge.tsx    # Numbered source citation pills with snippet tooltips
│               ├── workspace.api.ts     # Workspace, Notebook, Section CRUD API client
│               ├── content.api.ts       # Page CRUD & block persistence API client
│               └── companion.api.ts     # AI Companion chat API client
│
├── server/                              # Product Backend — Node.js + Express + MongoDB
│   ├── package.json
│   └── src/
│       ├── index.js                     # Server bootstrap + MongoDB connection
│       ├── app.js                       # Express app, Helmet, CORS, cookies, routes, error handlers
│       ├── config/
│       │   ├── env.js                   # Typed environment config
│       │   ├── database.js              # Mongoose connection setup
│       │   └── cloudinary.js            # Cloudinary SDK configuration
│       ├── shared/
│       │   ├── errors/                  # AppError, errorHandler, notFoundHandler
│       │   ├── middleware/              # asyncHandler, Zod validateRequest
│       │   ├── responses/               # Standardized ApiResponse helpers
│       │   └── utils/                   # Mongo ObjectId validation helpers
│       └── modules/
│           ├── auth/                    # Register, login, JWT access + rotating httpOnly refresh tokens
│           ├── users/                   # User Mongoose model (bcryptjs hashed passwords)
│           ├── workspaces/              # Workspace CRUD + ownership validation
│           ├── notebooks/               # Notebook CRUD scoped to workspaces
│           ├── sections/                # Section CRUD scoped to notebooks
│           ├── pages/                   # Page CRUD + block schema + knowledgeStatus tracking
│           ├── uploads/                 # Multer memory upload -> Cloudinary (or dev data-URI fallback)
│           ├── knowledge/
│           │   └── knowledge.service.js # Fire-and-forget bridge to Python AI indexing service
│           ├── companion/
│           │   ├── companion.route.js   # POST /api/v1/companion/chat
│           │   └── companion.controller.js # Proxies chat requests to Python AI service
│           └── health/
│               └── health.route.js      # GET /api/v1/health
│
├── ai-service/                          # AI & RAG Microservice — Python + FastAPI
│   ├── requirements.txt
│   └── app/
│       ├── main.py                      # FastAPI app + Qdrant collection lifespan initialization
│       ├── core/
│       │   └── auth.py                  # X-Internal-Token service-to-service guard
│       ├── schemas/
│       │   ├── chat.py                  # ChatRequest, Source, ChatResponse
│       │   └── indexing.py              # BlockItem, IndexPageRequest, IndexPageResponse
│       ├── api/
│       │   ├── health.py                # GET /internal/v1/health/
│       │   ├── index.py                 # POST /internal/v1/index/page
│       │   └── chat.py                  # POST /internal/v1/chat
│       └── services/
│           ├── chunking_service.py      # Heading-aware block chunker (600-char target)
│           ├── embedding_service.py     # Gemini Embedding API (models/gemini-embedding-001, 768-dim)
│           ├── qdrant_service.py        # Qdrant collection, keyword indexes, upsert & scoped search
│           ├── rag_service.py           # Indexing & grounded prompt orchestration
│           └── gemini.py                # Gemini generative service (gemini-3.1-flash-lite)
│
└── docs/                                # Architecture, PRD, API specs, and milestone walkthroughs
    ├── 01-Product-Requirements-Document.md
    ├── 02-System-Architecture.md
    ├── 03-Database-Design.md
    ├── 04-AI-Architecture.md
    ├── 05-API-Specification.md
    ├── 06-Frontend-Architecture.md
    ├── 07-Design-System.md
    ├── 08-Development-Guidelines.md
    ├── 09-Roadmap.md
    ├── 10-Engineering-Decisions.md
    └── walkthrough/
        ├── 1-Foundation-Walkthrough.md
        └── history/                     # Sequential milestone walkthroughs (1–12+)
```

---

## 🧠 AI Companion & RAG Pipeline

Microcosm separates product CRUD (Node.js) from vector indexing and LLM orchestration (Python FastAPI) over an authenticated internal HTTP boundary (`X-Internal-Token`).

### RAG Pipeline Architecture

```
Page Saved (MongoDB)
    │  knowledgeStatus = "pending"
    ▼
[knowledge.service.js]     ← Fire-and-forget POST /internal/v1/index/page
    │
    ▼
[chunking_service.py]      ← Sorts blocks by position; skips empty/image blocks
    │                        Flushes on headings & >= 600 chars; prepends [Heading]
    ▼
[embedding_service.py]     ← Google Gemini Embeddings (models/gemini-embedding-001, 768-dim)
    │
    ▼
[qdrant_service.py]        ← Deletes stale pageId points, upserts new UUID vectors
                             Collection: "microcosm_notes" (COSINE, keyword indexes on pageId & workspaceId)

User Prompt (AI Companion)
    │
    ▼
[POST /api/v1/companion/chat] → [POST /internal/v1/chat]
    │
    ▼
[Qdrant Semantic Search]   ← Filters by workspaceId (+ optional notebookId / pageId), top_k = 5
    │
    ├─ Hits found ─────────▶ [Grounded Gemini Prompt] → gemini-3.1-flash-lite + Deduplicated Sources
    │
    └─ No hits / unconfigured ─▶ [Direct Gemini Fallback] → gemini-3.1-flash-lite (sources: [])
```

### Key RAG Capabilities
- **Heading-Aware Block Chunking** — `chunk_blocks()` groups `paragraph`, `heading`, `code`, `checklist`, and `quote` blocks up to `600` characters, flushing at headings and prepending `[{current_heading}]` so every chunk retains section context and source `blockIds`.
- **Automatic Sync & Status Tracking** — When pages are saved in Node.js, `knowledge.service.js` asynchronously triggers re-indexing and updates `knowledgeStatus` (`not_indexed` → `pending` → `indexed` / `failed`), surfaced in the editor via `KnowledgePill`.
- **Scoped Vector Retrieval** — Supports `workspace`, `notebook`, and `page` retrieval scopes using Qdrant `FieldCondition` filters on `workspaceId`, `notebookId`, and `pageId`.
- **Source Citations** — `rag_service.py` deduplicates retrieved chunks by `pageId` and returns `Source` objects (`pageId`, `pageTitle`, 200-char `snippet`), rendered in the UI as interactive `CitationBadge` pills with hover previews.
- **Graceful Fallback** — If Qdrant is unconfigured or returns no matching context for a query, `/internal/v1/chat` seamlessly falls back to `GeminiService.generate_response()` so the Companion remains responsive.

---

## 📝 Block-Based Knowledge Editor

The editor (`client/src/modules/editor/MicrocosmEditor.tsx`) is built on **TipTap v2** with custom extensions tailored for structured note-taking:

- **Persistent Block Identity (`BlockIdExtension`)** — Automatically attaches and preserves a unique `data-block-id` attribute on `heading`, `paragraph`, `blockquote`, `codeBlock`, `image`, and `taskItem` nodes for fine-grained RAG chunk attribution.
- **Slash Commands (`SlashCommandExtension` + `SlashCommandMenu`)** — Type `/` on any line to open a keyboard-navigable (`↑`/`↓`/`Enter`/`Escape`) command menu for **Heading 1**, **Heading 2**, **Bullet List**, **Task List**, **Quote**, and **Image**.
- **Contextual Toolbars** — Includes a selection-triggered **BubbleMenu** (Bold, Italic, Strikethrough, Inline Code) and an empty-line **FloatingMenu** (H1, H2, Bullet List, Task List, Quote).
- **Resizable & Pasteable Images (`ResizableImageExtension`, `ImagePasteExtension`)** — Paste images directly from the clipboard or upload via the toolbar button (`POST /api/v1/uploads/images`); drag the bottom-right handle (`nwse-resize`, minimum width `100px`) to resize images with persisted width.
- **Auto-Save & Title Sync** — Debounced auto-save (`1400ms`) with live `saved` / `dirty` / `scheduled` / `saving` status indicators, manual `Save now` trigger, and automatic page title derivation from the first block.

---

## 🛠️ Tech Stack

### Frontend (`client/`)

| Technology | Purpose |
|---|---|
| **React 18** (`18.3.1`) | UI framework |
| **TypeScript** (`5.7.2`) | Static typing |
| **Vite** (`6.0.5`) | Fast dev server and bundler |
| **TipTap** (`2.26.1`) | Extensible block-based rich text editor (`StarterKit`, `TaskList`, `TaskItem`, `CodeBlockLowlight`, `Placeholder`, `Suggestion`) |
| **lowlight** (`3.3.0`) | Syntax highlighting for code blocks |
| **TanStack Query** (`5.83.0`) | Server state caching, mutations, and synchronization |
| **React Router v6** (`6.28.0`) | Client-side routing (`/login`, `/register`, `/app`) |
| **Framer Motion** (`11.15.0`) | Thinking indicator animations and UI transitions |
| **react-markdown** (`9.0.1`) | Markdown rendering for AI Companion responses |
| **Lucide React** (`0.468.0`) | Icon system |
| **tippy.js** (`6.3.7`) | Floating slash-command menu positioning |

### Product Backend (`server/`)

| Technology | Purpose |
|---|---|
| **Node.js 18+ & Express** (`4.21.2`) | REST API server and routing |
| **MongoDB & Mongoose** (`9.8.0`) | Document storage for Users, RefreshTokens, Workspaces, Notebooks, Sections, Pages, and Assets |
| **jsonwebtoken** (`9.0.3`) & **bcryptjs** (`3.0.3`) | JWT access/refresh authentication and password hashing |
| **Zod** (`4.4.3`) | Request body, params, and query schema validation |
| **Cloudinary** (`2.5.1`) & **Multer** (`1.4.5-lts.1`) | Image upload streaming and signed upload parameters |
| **Helmet** (`8.0.0`) & **CORS** (`2.8.5`) | HTTP security headers and origin control |
| **cookie-parser** (`1.4.7`) & **Morgan** (`1.10.0`) | `httpOnly` cookie parsing and request logging |

### AI & RAG Microservice (`ai-service/`)

| Technology | Purpose |
|---|---|
| **Python 3.10+ & FastAPI** (`>=0.115.6`) | Async internal AI/RAG microservice |
| **Uvicorn** (`>=0.34.0`) | ASGI server |
| **Pydantic** (`>=2.10.4`) | Request/response schema validation |
| **google-generativeai** (`>=0.8.0`) | Gemini `gemini-3.1-flash-lite` generation & `models/gemini-embedding-001` embeddings |
| **qdrant-client** (`>=1.9.0`) | Qdrant Cloud vector database client (`microcosm_notes` collection) |
| **python-dotenv** (`>=1.0.1`) | Environment configuration |

---

## 🔌 API Endpoints

### Node.js Product Backend (`/api/v1`)

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | — | Backend health check |
| `POST` | `/api/v1/auth/register` | — | Register user account |
| `POST` | `/api/v1/auth/login` | — | Authenticate user & issue access + `httpOnly` refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Cookie | Rotate refresh token & issue new access token |
| `POST` | `/api/v1/auth/logout` | Cookie | Revoke refresh token & clear cookie |
| `GET` | `/api/v1/auth/me` | Bearer | Get current authenticated user |
| `GET` / `POST` | `/api/v1/workspaces` | Bearer | List or create workspaces |
| `GET` / `PATCH` / `DELETE` | `/api/v1/workspaces/:workspaceId` | Bearer | Get, update, or delete a workspace |
| `GET` / `POST` | `/api/v1/workspaces/:workspaceId/notebooks` | Bearer | List or create notebooks in a workspace |
| `PATCH` / `DELETE` | `/api/v1/notebooks/:notebookId` | Bearer | Update or delete a notebook |
| `GET` / `POST` | `/api/v1/notebooks/:notebookId/sections` | Bearer | List or create sections in a notebook |
| `PATCH` / `DELETE` | `/api/v1/sections/:sectionId` | Bearer | Update or delete a section |
| `GET` / `POST` | `/api/v1/sections/:sectionId/pages` | Bearer | List or create pages in a section |
| `GET` / `PATCH` / `DELETE` | `/api/v1/pages/:pageId` | Bearer | Get, update (triggers RAG indexing), or delete a page |
| `POST` | `/api/v1/companion/chat` | Bearer | Query the RAG AI Companion (proxied to Python AI service) |
| `POST` | `/api/v1/uploads/images` | Bearer | Upload image via Multer to Cloudinary (or dev data-URI fallback) |
| `POST` | `/api/v1/uploads/images/signature` | Bearer | Generate signed Cloudinary upload parameters |

### Python AI Service (`/internal/v1`)

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/internal/v1/health/` | — | AI service health check |
| `POST` | `/internal/v1/index/page` | `X-Internal-Token` | Chunk, embed, and upsert page blocks into Qdrant |
| `POST` | `/internal/v1/chat` | `X-Internal-Token` | Semantic search in Qdrant + grounded Gemini response with citations |

---

## 🎨 Design System & Visual Specialties

Built with a **dark-first** CSS custom property design system (`client/src/styles/index.css`) inspired by developer tools and editorial notebooks:

- **Color Palette** — Deep obsidian canvas (`#030304`), elevated dark surfaces (`#0c0c0f`), and purposeful accent tokens: Orange (`#f07d2a`), Blue (`#5ba3f5`), and Purple (`#a673ff`).
- **Architectural Grid & Spotlights** — Subtle `52px × 52px` CSS grid overlay paired with soft radial-gradient spotlights.
- **Glassmorphic 3-Pane Shell** — Sticky translucent sidebar (`backdrop-filter: blur(24px)`), distraction-free central document canvas, and collapsible right-hand AI Companion panel.
- **Developer-Themed Microcopy** — Intentional code-inspired labels (`<Microcosm />`, `// library`, `import { Knowledge } from "@you/memory"`).
- **Onboarding Gate** — New users with zero workspaces receive a guided `OnboardingOverlay` that provisions their first workspace, notebook, `"Home"` section, and `"Getting Started"` page.

---

## 🚀 Features

- **Structured Knowledge Tree** — Create, inline-rename (`Enter`/`Escape`), and delete Workspaces, Notebooks, Sections, and Pages from the sidebar.
- **Rich Block Editor** — TipTap editor with headings, lists, nested task checklists, blockquotes, syntax-highlighted code blocks, `/` slash commands, and bubble/floating toolbars.
- **Clipboard & Resizable Images** — Paste images directly from the clipboard or upload from disk with drag-to-resize persistence and Cloudinary hosting.
- **Automatic Vector Indexing** — Saving a page automatically syncs its blocks to Qdrant in the background with live `KnowledgePill` status (`not_indexed`, `pending`, `indexed`, `failed`).
- **Grounded AI Companion** — Ask questions across your knowledge base with Markdown-formatted answers, starter prompt chips, animated thinking indicator, and clickable source citation badges with snippet tooltips.
- **Secure Authentication** — Full registration/login flow with automatic silent token refresh on app load.

---

## 🔒 Security

| Layer | Implementation |
|---|---|
| **Password Hashing** | `bcryptjs` with `12` salt rounds (`auth.service.js`) |
| **Token Architecture** | Short-lived JWT access tokens (`15m` default) + `7d` JWT refresh tokens stored as SHA-256 hashes in MongoDB (`RefreshToken`) and `httpOnly` cookies (`microcosm_refresh`) with rotation on `/refresh` |
| **Internal Service Auth** | Node.js ↔ FastAPI communication guarded by `X-Internal-Token` (`verify_internal_token`) |
| **Input Validation** | Zod schema validation (`validateRequest`) on Node.js routes + Pydantic models on FastAPI endpoints |
| **HTTP & CORS Hardening** | `helmet()` security headers + strict `CLIENT_ORIGIN` CORS allowlist with `credentials: true` |
| **Upload Limits** | `multer.memoryStorage()` capped at `10 MB` per image upload |
| **Error Isolation** | Centralized `AppError`, `notFoundHandler`, and `errorHandler` preventing raw stack trace leaks |

---

## 📦 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+
- **MongoDB** (local instance or MongoDB Atlas)
- **Google Gemini API Key** — [aistudio.google.com](https://aistudio.google.com)
- **Qdrant Cloud** cluster (or local Qdrant) — [cloud.qdrant.io](https://cloud.qdrant.io) *(for RAG indexing & retrieval)*
- **Cloudinary** account *(optional — falls back to base64 data URIs in local development)*

### 1. Clone the Repository

```bash
git clone https://github.com/adityakumarsingh2/Microcosm.git
cd Microcosm
```

### 2. Configure & Start the Node.js Backend (`server/`)

```bash
cd server
npm install
```

Create `server/.env`:

```env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://127.0.0.1:5173
MONGO_URI=mongodb://127.0.0.1:27017/microcosm
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
PYTHON_AI_SERVICE_URL=http://127.0.0.1:8000
INTERNAL_SERVICE_TOKEN=your_shared_internal_token

# Optional — Cloudinary image hosting
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Start the backend:

```bash
npm run dev
```

Health check: `http://127.0.0.1:5000/api/v1/health`

> **Windows tip:** If port `5000` is occupied, run `$env:PORT=5001; node src/index.js`.

### 3. Configure & Start the Python AI Service (`ai-service/`)

```bash
cd ../ai-service
python -m venv .venv
```

Activate & install dependencies:

```powershell
# Windows PowerShell
.venv\Scripts\python -m pip install -r requirements.txt
```

```bash
# macOS / Linux
source .venv/bin/activate && pip install -r requirements.txt
```

Create `ai-service/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key
INTERNAL_SERVICE_TOKEN=your_shared_internal_token
```

Start the FastAPI service:

```powershell
# Windows
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health check: `http://127.0.0.1:8000/internal/v1/health/`

### 4. Start the Frontend (`client/`)

```bash
cd ../client
npm install
npm run dev
```

Open `http://127.0.0.1:5173/` in your browser.

> You can also use the root `package.json` convenience scripts: `npm run dev:client`, `npm run dev:server`, and `npm run dev:ai`.

---

## 📚 Documentation

Detailed product, architecture, and engineering specifications live in [`docs/`](docs/):

- [01 — Product Requirements Document](docs/01-Product-Requirements-Document.md)
- [02 — System Architecture](docs/02-System-Architecture.md)
- [03 — Database Design](docs/03-Database-Design.md)
- [04 — AI Architecture](docs/04-AI-Architecture.md)
- [05 — API Specification](docs/05-API-Specification.md)
- [06 — Frontend Architecture](docs/06-Frontend-Architecture.md)
- [07 — Design System](docs/07-Design-System.md)
- [08 — Development Guidelines](docs/08-Development-Guidelines.md)
- [09 — Roadmap](docs/09-Roadmap.md)
- [10 — Engineering Decisions](docs/10-Engineering-Decisions.md)
- [Milestone Walkthrough History](docs/walkthrough/history/)

---

## 📄 License

This project is open source and available under the **MIT License**.

---

<p align="center">
  Built with ❤️ by <strong>Aditya Kumar Singh</strong>
</p>
