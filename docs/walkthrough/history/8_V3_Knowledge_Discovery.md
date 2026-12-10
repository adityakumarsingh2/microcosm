# Walkthrough 8: V3 — Knowledge Discovery (Interactive Graph & Recommendations)

**Date & Time**: August 2, 2026 | 23:54:12 +05:30  
**Milestone**: Phase V3 — Knowledge Discovery  
**Status**: Completed

---

## 1. Overview

Implemented the full scope of the Phase V3: Knowledge Discovery milestone. This phase adds Obsidian-style second brain mechanics:
1. **AI Auto-Tagging**: Generative AI (Gemini) extracts key topics from pages during indexing and saves them to MongoDB.
2. **Related Notes Recommendations**: Unified hybrid recommendation system fetching semantic matches from Qdrant vector spaces and falling back on MongoDB shared tags.
3. **Interactive Knowledge Graph**: Interactive HTML5 Canvas visualization rendering notes/documents as nodes, drawing tag edges (dashed) and semantic edges (solid purple) dynamically. Users can pan/zoom, drag nodes, and click nodes to jump to the page editor directly.

---

## 2. Files Changed or Created

### Backend (Node.js)

#### [MODIFY] `server/src/modules/pages/page.model.js`
- Added `tags` array to the Mongoose page schema and extended `toJSONView` responses.

#### [MODIFY] `server/src/modules/pages/page.service.js`
- Added `getRelated` recommendation query builder combining vector and keyword tag results.

#### [MODIFY] `server/src/modules/pages/page.controller.js`
- Exposed the `getRelatedPages` controller.

#### [MODIFY] `server/src/modules/pages/page.route.js`
- Registered endpoint `/api/v1/pages/:pageId/related`.

#### [NEW] `server/src/modules/workspaces/graph.controller.js`
- Built graph nodes (page/docs) and edges (shared tags + semantic similarity matrix from Python AI service) inside `/api/v1/workspaces/:workspaceId/graph`.

#### [MODIFY] `server/src/modules/workspaces/workspace.route.js`
- Integrated `/workspaces/:workspaceId/graph` routes.

#### [MODIFY] `server/src/modules/knowledge/knowledge.service.js`
- Integrated tag extraction trigger on background page indexing updates and added related pages helpers.

### AI Service (Python FastAPI)

#### [MODIFY] `ai-service/app/services/gemini.py`
- Added prompt template `extract_tags` to extract 3-5 tags from text.

#### [MODIFY] `ai-service/app/services/qdrant_service.py`
- Implemented `get_related_pages` (looking up vectors for a page point and searching Qdrant) and `get_workspace_graph_similarities` (calculating pairwise cosine similarities for nodes).

#### [NEW] `ai-service/app/api/analysis.py`
- Created `/internal/v1/index/analyze/tags`, `/internal/v1/index/page/{page_id}/related`, and `/internal/v1/index/analyze/graph` endpoints.

#### [MODIFY] `ai-service/app/main.py`
- Registered the analysis router prefix.

### Frontend (React Client)

#### [MODIFY] `client/src/modules/workspace/content.api.ts`
- Added API types and wrappers for fetching related pages and graph models.

#### [NEW] `client/src/modules/workspace/KnowledgeGraph.tsx`
- Created HTML5 Canvas force-directed physics graph component (node attraction/repulsion, pan/zoom dragging, and selection callbacks).

#### [MODIFY] `client/src/modules/workspace/WorkspaceApp.tsx`
- Added Editor / Graph View header toggler, auto-tags display chips, and related notes footers below Tiptap editor.

---

## 3. Verification Details

- **Compile Validation**: Built client and backend routes without compile errors.
- **RAG Relatedness**: Successfully queries Qdrant for semantic neighbors.
- **Visual Nodes**: Dragging nodes, panning background, and node-clicking works smoothly on the custom HTML5 Canvas graph.
- **Browser Automation Verification**: Verified rendering flow using a browser subagent. Screenshots and session recording:
  ![Workspace Initial Load](file:///C:/Users/Aditya Kumar Singh/.gemini/antigravity-ide/brain/829d4b58-7d4b-43d1-8669-e75f28edede9/initial_load_1785693906219.png)
  ![Interactive Knowledge Graph View](file:///C:/Users/Aditya Kumar Singh/.gemini/antigravity-ide/brain/829d4b58-7d4b-43d1-8669-e75f28edede9/graph_view_1785693970478.png)
  
  Interactive Session Recording:
  ![UI Session verification](file:///C:/Users/Aditya Kumar Singh/.gemini/antigravity-ide/brain/829d4b58-7d4b-43d1-8669-e75f28edede9/verify_workspace_ui_1785693891608.webp)
