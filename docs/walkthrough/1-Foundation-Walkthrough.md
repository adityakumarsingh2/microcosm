# Microcosm Foundation Walkthrough

Version: 1.2  
Status: Current Implementation Walkthrough  
Last updated: July 25, 2026

---

## 1. Purpose Of This Document

This walkthrough explains the current working foundation of Microcosm from product vision to implementation details.

It is written for future development sessions, future contributors, and future-you. The goal is simple: if someone opens this repository after a break, they should understand what exists, why it exists, how to run it, how the pieces communicate, and what should be built next.

Microcosm is not being treated as a small demo app. It is being built as a production-minded AI-native Knowledge Operating System.

---

## 2. Product Summary

Microcosm is an AI-native Knowledge Operating System for capturing, organizing, retrieving, and growing personal knowledge.

The product is designed around this idea:

> Notes should not stay passive. They should become an intelligent, connected, searchable second brain.

The current implementation focuses on the first necessary product loop:

```text
Auth
  -> Workspace
      -> Notebook
          -> Section
              -> Page
                  -> Blocks
                      -> Save
```

This loop must exist before RAG, embeddings, AI summaries, OCR, or knowledge graphs become useful. AI needs reliable source content first.

---

## 3. Current Architecture

Microcosm uses a hybrid product + AI architecture.

```text
React + TypeScript Client
        |
        | HTTP + Cookies
        v
Node.js Express Product Backend
        |
        | Future internal calls
        v
Python FastAPI AI Service
```

The main architecture principle is:

> Node.js runs Microcosm as a product. Python powers Microcosm as an AI system.

### 3.1 Node.js Responsibilities

The Node backend owns product workflows:

- Authentication
- Users
- Workspaces
- Notebooks
- Sections
- Pages
- Blocks
- Access control
- API responses
- File upload coordination later
- Background job coordination later

### 3.2 Python Responsibilities

The Python AI service will own AI workflows:

- RAG
- Embeddings
- Chunking
- Prompt building
- LLM orchestration
- OCR later
- PDF parsing later
- AI summaries later
- AI Companion intelligence later

### 3.3 Storage Direction

The target architecture uses different storage systems for different responsibilities:

```text
MongoDB Atlas     -> source of truth for users, workspaces, notes, pages, blocks
Qdrant            -> vector search and embeddings later
Cloudinary        -> image storage in V1
Redis + BullMQ    -> background jobs later
```

Current implementation uses MongoDB for product data. Qdrant, Cloudinary, and Redis are not implemented yet.

---

## 4. Repository Structure

Current root structure:

```text
Microcosm/
  client/
  server/
  ai-service/
  docs/
  package.json
  README.md
  .gitignore
```

### 4.1 client

The React frontend application.

It contains:

- Vite setup
- React Router
- TanStack Query
- Auth screens
- Protected app route
- Workspace shell
- Notebook/section/page sidebar
- Tiptap editor
- Portfolio-inspired visual theme

### 4.2 server

The Node.js product backend.

It contains:

- Express app setup
- MongoDB connection
- Auth module
- User model
- Workspace module
- Notebook module
- Section module
- Page module
- Shared error handling
- Shared request validation
- Shared API response helpers

### 4.3 ai-service

The Python FastAPI AI service.

It currently contains:

- FastAPI app setup
- Internal health route
- Python dependency file

It does not yet contain the RAG pipeline.

### 4.4 docs

The product and engineering documentation suite.

Existing docs include:

```text
01-Product-Requirements-Document.md
02-System-Architecture.md
03-Database-Design.md
04-AI-Architecture.md
05-API-Specification.md
06-Frontend-Architecture.md
07-Design-System.md
08-Development-Guidelines.md
09-Roadmap.md
10-Engineering-Decisions.md
11-Foundation-Walkthrough.md
```

Note: the repository currently ignores `docs/` in `.gitignore`, so docs changes may not appear in normal Git status unless that policy is changed.

---

## 5. Frontend Overview

Frontend path:

```text
client/
```

Important files:

```text
client/package.json
client/index.html
client/vite.config.ts
client/tsconfig.json
client/src/main.tsx
client/src/modules/app/App.tsx
client/src/modules/auth/AuthProvider.tsx
client/src/modules/auth/AuthPage.tsx
client/src/modules/auth/ProtectedRoute.tsx
client/src/modules/workspace/WorkspaceApp.tsx
client/src/modules/workspace/workspace.api.ts
client/src/modules/workspace/content.api.ts
client/src/modules/editor/MicrocosmEditor.tsx
client/src/shared/api/api-client.ts
client/src/styles/index.css
```

---

## 6. Frontend Dependencies

The frontend uses:

- React
- TypeScript
- Vite
- React Router
- TanStack Query
- Tiptap
- Lucide React

Important scripts:

```json
{
  "dev": "vite --host 127.0.0.1",
  "build": "tsc -b && vite build",
  "preview": "vite preview --host 127.0.0.1"
}
```

### Why TanStack Query

Microcosm depends heavily on server state:

- Current user
- Workspaces
- Notebooks
- Sections
- Pages
- AI responses later
- Search results later

TanStack Query gives caching, refetching, mutation invalidation, loading states, and error states without manually building that infrastructure.

---

## 7. Frontend Routing

Routes currently behave like this:

```text
/          -> redirects to /app
/login     -> login screen
/register  -> register screen
/app       -> protected workspace shell
```

The `/app` route is protected. If the user is not authenticated, they are redirected to `/login`.

---

## 8. Auth Frontend

Auth files:

```text
client/src/modules/auth/auth.api.ts
client/src/modules/auth/AuthProvider.tsx
client/src/modules/auth/AuthPage.tsx
client/src/modules/auth/ProtectedRoute.tsx
```

### 8.1 AuthProvider Responsibilities

`AuthProvider` handles:

- In-memory access token
- Session bootstrap using `/auth/refresh`
- Login
- Register
- Logout
- Current user state
- Auth loading state

Important security decision:

> Access tokens are not stored in localStorage.

The frontend keeps the access token in memory only. The refresh token lives in an HTTP-only cookie controlled by the backend.

### 8.2 Why No localStorage For Access Tokens

`localStorage` is accessible from JavaScript. If an XSS vulnerability appears later, an attacker could steal tokens from it.

The current model is safer:

```text
Access token   -> memory only
Refresh token  -> HTTP-only cookie
```

This follows a more production-minded authentication pattern.

---

## 9. Frontend API Client

File:

```text
client/src/shared/api/api-client.ts
```

Responsibilities:

- Centralize API base URL
- Send JSON requests
- Attach bearer token when provided
- Include cookies using `credentials: "include"`
- Normalize API errors through `ApiError`

Default API base URL:

```text
http://127.0.0.1:5000/api/v1
```

Override with:

```text
VITE_API_BASE_URL=http://127.0.0.1:5001/api/v1
```

Use this if the backend runs on a different port.

---

## 10. Workspace Frontend

Main file:

```text
client/src/modules/workspace/WorkspaceApp.tsx
```

This is currently the primary app screen.

It handles:

- Loading workspaces
- Selecting active workspace
- Loading notebooks for active workspace
- Creating notebooks
- Loading sections for active notebook
- Creating sections
- Loading pages for active section
- Creating pages
- Opening active page
- Editing page title
- Saving page blocks
- Providing a live AI Companion sidebar (`.neo-panel`) connected to Gemini for real-time document chat, suggested queries, and animated UI feedback

Current live hierarchy:

```text
Workspace
  -> Notebook
      -> Section
          -> Page
```

The UI has moved beyond placeholder data. It now talks to the real backend APIs for content persistence and AI interaction.

---

## 11. Content API Frontend

File:

```text
client/src/modules/workspace/content.api.ts
```

This file defines typed API functions for the content hierarchy.

Current functions:

```text
listNotebooks
createNotebook
listSections
createSection
listPages
createPage
getPage
updatePage
```

Connected backend endpoints:

```text
GET  /api/v1/workspaces/:workspaceId/notebooks
POST /api/v1/workspaces/:workspaceId/notebooks
GET  /api/v1/notebooks/:notebookId/sections
POST /api/v1/notebooks/:notebookId/sections
GET  /api/v1/sections/:sectionId/pages
POST /api/v1/sections/:sectionId/pages
GET  /api/v1/pages/:pageId
PATCH /api/v1/pages/:pageId
```

### Why This File Exists

The app should not scatter `fetch()` calls across UI components. Keeping API calls in a dedicated module makes the code easier to maintain, test, and replace later.

---

## 12. Editor Frontend

File:

```text
client/src/modules/editor/MicrocosmEditor.tsx
```

The editor is built with Tiptap.

Current Tiptap extensions:

- StarterKit
- BlockIdExtension (permanent node-level block IDs)
- ResizableImageExtension (custom React node view for resizing and dragging images)
- ImagePasteExtension (smart clipboard filtering)
- SlashCommandExtension (type `/` for quick formatting commands)
- Placeholder
- TaskList
- TaskItem

### 12.1 Current Editor Responsibilities

The editor now:

- Receives saved Microcosm blocks from the backend
- Converts blocks into a Tiptap document
- Displays the editable document
- Converts the Tiptap document back into Microcosm blocks
- Saves blocks through the parent page update mutation
- Autosaves after a debounce
- Provides a manual `Save now` action
- Shows save state in the toolbar

### 12.2 Save States

The toolbar can show:

```text
Saved
Unsaved
Queued
Saving
```

Meaning:

- `Saved`: current backend state and editor state are aligned.
- `Unsaved`: user has edited content locally.
- `Queued`: autosave has been triggered.
- `Saving`: backend update request is in progress.

### 12.3 Autosave

Autosave waits briefly after edits before saving.

Current debounce window:

```text
1400ms
```

Why this matters:

- Avoids saving every keystroke
- Reduces backend load
- Improves UX because users do not need to manually save
- Keeps source content ready for future Knowledge Layer indexing

### 12.4 Block Conversion & Permanent IDs

Current supported frontend block conversion:

- heading
- paragraph
- quote
- code
- image

The editor now incorporates `BlockIdExtension`, which attaches and preserves permanent `blockId` attributes on Tiptap nodes during editing and serialization. This makes citations, vector embeddings, AI summaries, and knowledge graph metadata reliable across edits.

### 12.5 Interactive Resizable & Draggable Images

Standard Tiptap image extensions render static `<img>` tags. Microcosm replaces this with a custom interactive image system:

- **ResizableImageExtension & ResizableImageComponent**: Wraps images inside `@tiptap/react`'s `NodeViewWrapper`. Clicking an image reveals an orange corner handle that users can drag to scale image width smoothly.
- **Drag-and-Drop Positioning**: Images are configured as block-level draggable nodes (`draggable: true`), allowing users to click and drag images anywhere within the document hierarchy.
- **Smart Clipboard Paste Handling**: `ImagePasteExtension` inspects clipboard transfer items during paste events. If actual text or HTML data is present (such as copying a selection from a webpage or word processor), the extension steps aside so normal text pasting succeeds without getting hijacked by embedded image data.

### 12.6 Layout Spacing & Typography Polish

To ensure long writing sessions remain comfortable and legible, paragraph spacing and line heights have been refined in `index.css`:

- Tightened paragraph `line-height` to `1.6` (reduced from 1.8).
- Set explicit vertical margins (`margin-top: 0.25em; margin-bottom: 0.25em;`) on `<p>` tags, removing excessive gaps between consecutive lines and blocks.

---

## 13. Frontend Styling And Theme

Main stylesheet:

```text
client/src/styles/index.css
```

The visual style is inspired by Aditya's portfolio articles section.

Theme characteristics:

- Near-black background
- Subtle grid texture
- Thin borders
- Orange primary accent
- Blue secondary accent
- Purple AI accent
- Monospace metadata
- Editorial serif headings
- Calm, focused workspace surfaces
- Stationary/fixed workspace navigation sidebar (`.sidebar`) with custom dark-theme scrollbars that stays anchored in view when scrolling long documents

Design principle:

> Dark is the atmosphere. Orange, blue, and purple are signals.

The goal is not to build a loud SaaS dashboard. Microcosm should feel quiet, classy, technical, and focused.

### 13.1 AI Companion UI/UX (Portfolio Theme Integration)

The AI Companion sidebar (`.neo-panel`) was redesigned by drawing inspiration from Aditya's portfolio chatbot while optimizing it for Microcosm's dark glassmorphic theme:

- **Glassmorphic Brutalism**: Replaced stark black-and-white borders with deep semi-transparent dark backgrounds (`rgba(10, 10, 14, 0.65)`), strong blur backdrops (`backdrop-filter: blur(28px)`), and subtle glowing borders.
- **Framer-Motion Animations**: Uses staggered entry sequences (`motion.div` and `motion.button`) so welcome messages, status labels, and suggestion chips float smoothly into place.
- **Interactive Suggestion Chips**: Clicking a suggested query automatically populates the chat box and focuses the input. Chips elevate slightly on hover (`transform: translateY(-1px)`) and press downward when clicked.
- **Responsive Layout**: On screens below `1100px`, `.neo-panel` shifts from sticky positioning to static block layout, preventing overlap and preserving responsiveness on mobile or tablet viewports.

---

## 14. Backend Overview

Backend path:

```text
server/
```

Important files:

```text
server/src/index.js
server/src/app.js
server/src/config/env.js
server/src/config/database.js
server/src/modules/auth/
server/src/modules/users/
server/src/modules/workspaces/
server/src/modules/notebooks/
server/src/modules/sections/
server/src/modules/pages/
server/src/shared/
```

---

## 15. Backend Entry Point

File:

```text
server/src/index.js
```

Responsibilities:

- Load environment variables
- Connect to MongoDB
- Start Express server

This file does not define middleware or routes.

Architecture rule:

```text
index.js = start server
app.js   = configure Express app
```

---

## 16. Express App

File:

```text
server/src/app.js
```

Responsibilities:

- Create Express app
- Register middleware
- Register routes
- Register not-found handler
- Register central error handler

Current middleware includes:

- helmet
- cors
- express.json
- cookie-parser
- morgan

Current mounted routes include:

```text
/api/v1/health
/api/v1/auth
/api/v1/workspaces
/api/v1/workspaces/:workspaceId/notebooks
/api/v1/notebooks/:notebookId/sections
/api/v1/sections/:sectionId/pages
/api/v1/pages/:pageId
```

---

## 17. Backend Config

Files:

```text
server/src/config/env.js
server/src/config/database.js
```

### 17.1 env.js

Centralizes environment variables such as:

- PORT
- CLIENT_ORIGIN
- MONGO_URI
- JWT secrets
- token expiry values
- NODE_ENV

### 17.2 database.js

Connects to MongoDB using `MONGO_URI`.

If `MONGO_URI` is missing, the server can start in limited mode and warns that MongoDB was skipped. For real auth and product data, `MONGO_URI` must be present.

---

## 18. Auth Backend

Auth module path:

```text
server/src/modules/auth/
```

Important files:

```text
auth.route.js
auth.controller.js
auth.service.js
auth.middleware.js
auth.tokens.js
auth.cookies.js
auth.validation.js
refresh-token.model.js
```

### 18.1 Auth Endpoints

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

### 18.2 Auth Flow

Register/login flow:

```text
User submits credentials
  -> backend validates payload
  -> backend hashes/checks password
  -> backend creates access token
  -> backend creates refresh token
  -> backend stores hashed refresh token
  -> backend sets refresh cookie
  -> backend returns safe user + access token
```

Refresh flow:

```text
Frontend starts/reloads
  -> calls /auth/refresh with cookie
  -> backend verifies refresh token
  -> backend rotates refresh token
  -> backend returns new access token
```

Logout flow:

```text
Frontend calls /auth/logout
  -> backend deletes refresh token record
  -> backend clears refresh cookie
```

### 18.3 Refresh Token Storage

The refresh token itself is not stored in plain text. The backend stores a hash of the refresh token.

This means if the database leaks, raw refresh tokens are not directly exposed.

---

## 19. User Backend

User model path:

```text
server/src/modules/users/user.model.js
```

The user stores:

- name
- email
- passwordHash
- avatarUrl
- timestamps

The model exposes a safe JSON method so password hashes are never returned to the frontend.

---

## 20. Product Hierarchy Backend

The current product hierarchy is:

```text
User
  -> Workspace
      -> Notebook
          -> Section
              -> Page
                  -> Blocks
```

This hierarchy is intentionally close to OneNote's mental model, while still preparing for an AI-native Knowledge Layer.

---

## 21. Workspace Backend

Module path:

```text
server/src/modules/workspaces/
```

Endpoints:

```text
GET    /api/v1/workspaces
POST   /api/v1/workspaces
GET    /api/v1/workspaces/:workspaceId
PATCH  /api/v1/workspaces/:workspaceId
DELETE /api/v1/workspaces/:workspaceId
```

Workspaces are owned by users. Future team collaboration can expand the workspace model with members and roles.

---

## 22. Notebook Backend

Module path:

```text
server/src/modules/notebooks/
```

Endpoints:

```text
GET    /api/v1/workspaces/:workspaceId/notebooks
POST   /api/v1/workspaces/:workspaceId/notebooks
PATCH  /api/v1/notebooks/:notebookId
DELETE /api/v1/notebooks/:notebookId
```

Notebooks belong to workspaces.

---

## 23. Section Backend

Module path:

```text
server/src/modules/sections/
```

Endpoints:

```text
GET    /api/v1/notebooks/:notebookId/sections
POST   /api/v1/notebooks/:notebookId/sections
PATCH  /api/v1/sections/:sectionId
DELETE /api/v1/sections/:sectionId
```

Sections belong to notebooks.

---

## 24. Page Backend

Module path:

```text
server/src/modules/pages/
```

Endpoints:

```text
GET    /api/v1/sections/:sectionId/pages
POST   /api/v1/sections/:sectionId/pages
GET    /api/v1/pages/:pageId
PATCH  /api/v1/pages/:pageId
DELETE /api/v1/pages/:pageId
```

Pages belong to sections and currently embed their blocks directly.

Supported V1 block types:

```text
heading
paragraph
code
checklist
quote
image
```

### 24.1 knowledgeStatus

Each page has a `knowledgeStatus` field:

```text
not_indexed
pending
indexed
failed
```

When blocks are created or updated, the backend marks the page as `pending`.

This prepares Microcosm for the future indexing pipeline:

```text
Page saved
  -> knowledgeStatus = pending
  -> background indexing job later
  -> embeddings generated later
  -> vector database updated later
  -> knowledgeStatus = indexed
```

---

## 25. Shared Backend Utilities

Shared path:

```text
server/src/shared/
```

Important shared pieces:

```text
errors/app-error.js
errors/error.handler.js
errors/not-found.handler.js
middleware/async-handler.js
middleware/validate-request.js
responses/api-response.js
utils/object-id.js
```

### 25.1 Why Shared Utilities Exist

The backend should not repeat error handling, validation parsing, and response formatting in every module.

This keeps controllers thin and makes behavior consistent.

### 25.2 API Response Shape

Success responses follow a consistent shape:

```json
{
  "success": true,
  "data": {}
}
```

Error responses follow a consistent shape:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

---

## 26. Python AI Service

AI service path:

```text
ai-service/
```

Important files:

```text
ai-service/requirements.txt
ai-service/app/main.py
ai-service/app/api/health.py
ai-service/app/api/chat.py
ai-service/app/services/gemini.py
ai-service/.env
```

Current routes:

```text
GET  /internal/v1/health/
POST /internal/v1/chat/
```

### 26.1 Gemini 3.1 Flash Lite Integration

The service configures `google-generativeai` with `GEMINI_API_KEY` to instantiate `gemini-3.1-flash-lite`. The `GeminiService` class handles asynchronous chat completions.

The Python service is intentionally internal. The frontend does not call it directly; instead, requests flow through the Node backend bridge:

```text
React Companion Panel (.neo-panel)
  -> POST /api/v1/companion/chat (Node Backend Bridge)
      -> POST http://127.0.0.1:8000/internal/v1/chat/ (Python AI Service)
          -> Gemini 3.1 Flash Lite
```

---

## 27. Running The Project Locally

### 27.1 Start Node Backend

From the server folder:

```powershell
cd server
npm install
npm run dev
```

Default backend URL:

```text
http://127.0.0.1:5000/api/v1/health
```

If `nodemon` fails because of local Windows sandbox/process issues, use direct Node:

```powershell
$env:PORT=5000; node src/index.js
```

If port 5000 is busy:

```powershell
$env:PORT=5001; node src/index.js
```

Then set the frontend API base URL accordingly.

### 27.2 Start Client

From the client folder:

```powershell
cd client
npm install
npm run dev
```

Default client URL:

```text
http://127.0.0.1:5173/
```

If backend is not on port 5000, create or update:

```text
client/.env
```

Example:

```text
VITE_API_BASE_URL=http://127.0.0.1:5001/api/v1
```

### 27.3 Start Python AI Service

From the AI service folder:

```powershell
cd ai-service
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health URL:

```text
http://127.0.0.1:8000/internal/v1/health/
```

If port 8000 is busy, use 8001:

```powershell
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

---

## 28. Required Environment Variables

The exact `.env` files should not be committed.

### 28.1 Server Environment

File:

```text
server/.env
```

Expected variables include:

```text
PORT=5000
CLIENT_ORIGIN=http://127.0.0.1:5173
MONGO_URI=your_mongodb_atlas_connection_string
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=30
NODE_ENV=development
```

`MONGO_URI` is required for auth and product data.

### 28.2 Client Environment

Optional file:

```text
client/.env
```

Use only if the backend is not running on the default port:

```text
VITE_API_BASE_URL=http://127.0.0.1:5000/api/v1
```

### 28.3 AI Service Environment

Future file:

```text
ai-service/.env
```

Will later hold:

```text
GEMINI_API_KEY=...
QDRANT_URL=...
QDRANT_API_KEY=...
```

Not needed for the current health-only AI service.

---

## 29. Current User Flow To Test

After starting the backend and client:

1. Open the client.
2. Register a new account or login.
3. Confirm the app redirects to `/app`.
4. Create a workspace if none exists.
5. Create a notebook.
6. Create a section.
7. Create a page.
8. Edit page content.
9. Wait for autosave or click `Save now`.
10. Refresh the page.
11. Confirm saved content persists.

Expected result:

```text
The auth session survives refresh through the refresh cookie.
The workspace hierarchy loads from MongoDB.
The page editor loads saved backend blocks.
The editor autosaves updates back to MongoDB.
```

---

## 30. Verification Performed

### 30.1 Backend Syntax Check

Server JavaScript files were checked with Node:

```powershell
Get-ChildItem -Recurse -Filter *.js server\src | ForEach-Object { node --check $_.FullName }
```

Result:

```text
Syntax checks passed.
```

### 30.2 Backend Route Smoke Checks

Verified behavior:

- `GET /api/v1/health` returns 200.
- `GET /api/v1/workspaces` without token returns 401.
- Invalid auth payload returns validation error.
- Full auth and hierarchy flow works after adding `MONGO_URI`.

The full backend flow tested:

```text
register user
  -> /auth/me
  -> create workspace
  -> create notebook
  -> create section
  -> create page with blocks
```

### 30.3 Frontend Build

Client build command:

```powershell
cd client
npm run build
```

Result:

```text
Build passes.
```

Known warning:

```text
Some chunks are larger than 500 kB after minification.
```

This is expected because Tiptap/editor dependencies are currently included in the main bundle. It is acceptable for the foundation phase.

Future fix:

- Route-level code splitting
- Manual Vite/Rollup chunks
- Lazy-load editor module

---

## 31. Known Limitations

Current limitations:

- No Cloudinary cloud storage yet (interactive image resizing, drag-and-drop, and local/base64 insertion are fully working in the editor, but cloud storage persistence is next)
- No RAG indexing yet
- No Qdrant integration yet
- No background jobs yet
- No Redis/BullMQ yet
- No autosave conflict resolution
- No AI selection toolbar yet
- No search implementation yet
- No tests yet

These are expected. The current stage is foundation and core product loop validation.

---

## 32. Important Engineering Decisions So Far

### 32.1 Use Hybrid Node + Python Architecture

Node handles product APIs. Python handles AI/RAG.

Reason:

- Node fits the MERN product layer.
- Python has stronger AI/RAG ecosystem.
- Keeps AI complexity out of the product backend.

### 32.2 Use HTTP-only Refresh Cookie

Reason:

- Avoid storing tokens in localStorage.
- More secure against token theft through XSS.
- Matches production auth patterns better.

### 32.3 Use Tiptap

Reason:

- Open source
- Headless
- Extensible
- Strong React support
- Suitable for custom AI/editor interactions later

### 32.4 Store Notes As Blocks

Reason:

- AI can reason over structured content more easily.
- Blocks can later map to embeddings, citations, summaries, and knowledge graph nodes.
- Better future support for images, code, callouts, equations, flashcards, and AI blocks.

### 32.5 Keep User Content Separate From Knowledge Layer

Current pages store source blocks.

Future AI metadata should live in a separate Knowledge Layer:

```text
User content = source of truth
AI metadata  = derived knowledge
```

This lets us regenerate embeddings, summaries, and relationships without mutating user notes.

---

## 33. Next Recommended Milestone

The recommended next milestone is:

```text
Cloudinary Image Blocks
```

Why this next:

- Image capture is part of V1.
- It validates object storage early.
- It makes the editor feel more real.
- It prepares future OCR and vision features.

Suggested build order:

1. Add Cloudinary dependency to Node backend.
2. Add Cloudinary environment variables.
3. Add authenticated upload endpoint.
4. Store uploaded asset metadata.
5. Add image insertion button in the editor.
6. Insert image into Tiptap.
7. Persist image as an `image` block.
8. Update docs and API specification.

---

## 34. Milestone After Image Upload

After Cloudinary image blocks, build:

```text
Node-to-Python Knowledge Layer Bridge
```

Suggested flow:

```text
Page saved
  -> backend marks page knowledgeStatus = pending
  -> backend calls or queues indexing job
  -> Python receives page blocks
  -> Python chunks text blocks
  -> Python generates embeddings
  -> Python stores vectors in Qdrant
  -> backend marks page knowledgeStatus = indexed
```

Initially this can be synchronous for learning. Later it should move to background jobs using Redis + BullMQ.

---

## 35. Development Philosophy

Microcosm should grow in layers:

```text
Foundation
  -> Auth
  -> Workspace hierarchy
  -> Editor persistence
  -> Image uploads
  -> Knowledge Layer bridge
  -> Embeddings
  -> Vector search
  -> RAG answers
  -> AI Companion
```

Avoid jumping straight into RAG before the source content system is reliable.

The product should be useful as a note-taking workspace first. Then AI should make that workspace intelligent.

---

## 36. Quick Recovery Checklist

If development breaks later, check in this order:

1. Is MongoDB Atlas reachable?
2. Is `MONGO_URI` present in `server/.env`?
3. Is the Node backend running?
4. Does `/api/v1/health` return success?
5. Is the client pointing to the correct API URL?
6. Are cookies being sent with `credentials: include`?
7. Does `/auth/refresh` return a new access token?
8. Does `/workspaces` return data with the access token?
9. Does the selected page exist in MongoDB?
10. Does `npm run build` pass in `client/`?

This checklist should solve most local development confusion.

---

## 37. Current Status

Current status:

```text
Product foundation: working
Auth: working
MongoDB connection: working
Workspace hierarchy APIs: working
Frontend hierarchy integration: working
Editor persistence & autosave: working
Editor permanent block IDs: working
Editor interactive images (resizing & dragging): working
Python AI service (Gemini 3.1 Flash Lite): working
Node-to-Python AI bridge (/api/v1/companion/chat): working
AI Companion UI/UX (Portfolio theme & framer-motion): working
Cloudinary image block persistence (/api/v1/uploads/images & Asset schema): working
RAG & Qdrant vector indexing: next
```

Microcosm now has a fully interactive writing experience with cloud image block uploading, resizing, dragging, and an AI companion experience, ready for vector indexing in the next phase.

