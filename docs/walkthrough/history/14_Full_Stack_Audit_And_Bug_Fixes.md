# 14 — Full-Stack Audit & Bug Fixes

**Date & Time:** 2026-12-11 20:16:20 +05:30

## Overview

Conducted a comprehensive audit across `client/`, `server/`, and `ai-service/`, and resolved build-breaking TypeScript errors, authorization/security gaps, Qdrant payload index & RAG scope bugs, cascade archive & vector cleanup issues, auth token refresh races, and editor/workspace UI defects.

## Files Changed or Created

### Frontend (`client/`)
- `[MODIFY]` `client/tsconfig.node.json` — Added `target: "ES2022"`, `lib: ["ES2022"]`, and `skipLibCheck: true` to fix `tsc -b` build failures.
- `[MODIFY]` `client/vite.config.ts` — Replaced `path.resolve(__dirname, "./src")` with `"/src"` to remove the `@types/node` dependency during `tsc -b`.
- `[MODIFY]` `client/src/shared/MayIHelpYouPopup.tsx` — Replaced `NodeJS.Timeout` with `ReturnType<typeof setTimeout>`.
- `[MODIFY]` `client/src/shared/api/api-client.ts` — Added shared access-token tracking (`setApiAccessToken`), `registerAuthHandlers`, and automatic deduplicated `401` → `POST /auth/refresh` retry logic.
- `[MODIFY]` `client/src/modules/auth/AuthProvider.tsx` — Deduplicated `bootstrapSession` with a module-level `bootstrapPromise` to prevent React `StrictMode` double-mount refresh token races, and wired `setApiAccessToken` / `registerAuthHandlers`.
- `[MODIFY]` `client/src/modules/uploads/uploads.api.ts` — Added optional `token` support (falling back to `api-client` token) so `POST /uploads/images` sends `Authorization: Bearer`.
- `[MODIFY]` `client/src/modules/editor/MicrocosmEditor.tsx` — Flushed pending autosave timer on unmount so edits made right before switching pages are not lost.
- `[MODIFY]` `client/src/modules/editor/ImagePasteExtension.ts` — Added `view.isDestroyed` guards before dispatching async image paste transactions.
- `[MODIFY]` `client/src/modules/editor/SlashCommandExtension.ts` — Added null-safe `popup?.[0]` guards in `onUpdate`, `onKeyDown`, and `onExit`.
- `[MODIFY]` `client/src/modules/editor/ResizableImageComponent.tsx` — Fixed `var(--orange)` to `hsl(var(--orange))`.
- `[MODIFY]` `client/src/modules/workspace/KnowledgeGraph.tsx` — Replaced unsupported Canvas 2D `var(...)` strings with resolved hex colors, moved `pan`/`zoom` to refs so `requestAnimationFrame` isn't restarted on pan/zoom, tracked drag distance so dragging nodes doesn't trigger click navigation, and attached a non-passive `wheel` listener.
- `[MODIFY]` `client/src/modules/workspace/StudyView.tsx` — Clamped `safeIndex` to prevent out-of-bounds card display after grading the last due card.
- `[MODIFY]` `client/src/modules/workspace/CommandPaletteModal.tsx` — Added `onOpen` callback so `Ctrl+K` / `Cmd+K` opens and closes the palette.
- `[MODIFY]` `client/src/modules/workspace/WorkspaceApp.tsx` — Fixed empty-state `.mutate()` calls, added `isFetching` guards to hierarchy auto-selection effects, made `handleNavigateToPage` fall back to `graphData.nodes` and `getPage()`, fixed `updatePageMutation` cache key closure bug, capped derived titles at 180 chars (excluding image blocks), wired `onOpen` on `CommandPaletteModal`, added `workspace` branch to `deleteModal`, gave the graph container an explicit height, and added `group` class to AI message containers for hover actions.

### Backend (`server/`)
- `[MODIFY]` `server/src/config/env.js` — Added production startup assertions preventing default `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and `INTERNAL_SERVICE_TOKEN` values.
- `[MODIFY]` `server/src/config/database.js` — Made `connectDatabase()` throw when `MONGO_URI` is missing.
- `[MODIFY]` `server/src/shared/errors/error.handler.js` — Mapped `MulterError`, `CastError`, and `ValidationError` to HTTP `400`.
- `[MODIFY]` `server/src/modules/auth/auth.tokens.js` — Added `jti: crypto.randomUUID()` to `signRefreshToken`.
- `[MODIFY]` `server/src/modules/auth/auth.service.js` — Made refresh token rotation atomic with `findOneAndUpdate` and added revoked-token reuse detection.
- `[MODIFY]` `server/src/modules/workspaces/graph.controller.js` — Added `workspaceService.getOwnedWorkspace` check, `env` token usage, and `AbortSignal.timeout`.
- `[MODIFY]` `server/src/modules/companion/companion.controller.js` — Added `workspaceId`/`notebookId`/`pageId` ownership checks, string validation for `prompt`, `env` config usage, and `AbortSignal.timeout`.
- `[MODIFY]` `server/src/modules/documents/document.controller.js` — Added `workspaceService.getOwnedWorkspace` checks on upload/list, removed Host-header URL construction in local fallback, and added `AbortSignal.timeout`.
- `[MODIFY]` `server/src/modules/study/card.controller.js` — Added `pageService.getOwnedPage` and `workspaceService.getOwnedWorkspace` checks, validated AI flashcards before `Card.deleteMany`, and added `AbortSignal.timeout`.
- `[MODIFY]` `server/src/modules/uploads/uploads.route.js` & `uploads.controller.js` — Added raster image MIME `fileFilter` and `workspaceId` ownership check.
- `[MODIFY]` `server/src/modules/knowledge/knowledge.service.js` — Added `deletePageIndex`, `AbortSignal.timeout`, safe non-string block serialization, `updatedAt` optimistic check to prevent stale indexing overwrites, and preserved existing tags on tag-extraction failure.
- `[MODIFY]` `server/src/modules/pages/page.service.js`, `section.service.js`, `notebook.service.js`, `workspace.service.js` — Added cascade archiving of child entities and Qdrant `deletePageIndex` cleanup, plus parent workspace ownership check in `notebookService.getOwnedNotebook` and title-change re-indexing.

### AI Service (`ai-service/`)
- `[MODIFY]` `ai-service/app/services/qdrant_service.py` — Ensured keyword payload indexes for `notebookId` and `documentId` alongside `pageId` and `workspaceId`, and normalized `cosine_similarity`.
- `[MODIFY]` `ai-service/app/schemas/chat.py` & `ai-service/app/api/chat.py` — Offloaded `retrieve_context` to `asyncio.to_thread`, respected `scope="workspace"` when `notebookId` is present, and populated `type` and `pageNum` on `Source`.
- `[MODIFY]` `ai-service/app/api/index.py` — Offloaded `index_page` to `asyncio.to_thread` and added `DELETE /internal/v1/index/page/{page_id}`.
- `[MODIFY]` `ai-service/app/api/document.py` & `analysis.py` — Offloaded synchronous Qdrant/PDF/embedding calls to `asyncio.to_thread`.
- `[MODIFY]` `ai-service/app/services/rag_service.py` — Cleared stale Qdrant chunks when `index_page` yields empty chunks, and fixed trailing micro-chunk duplication in `index_document`.
- `[MODIFY]` `ai-service/app/services/chunking_service.py` — Split oversized single blocks (`> 600` chars) to stay within embedding token limits.
- `[MODIFY]` `ai-service/app/services/pdf_parser.py` — Added `timeout=30` to `urllib.request.urlopen`.
- `[MODIFY]` `ai-service/app/services/gemini.py` — Prevented `ValueError` crash in `generate_flashcards` exception logger when `response.text` is unavailable.

### Documentation
- `[NEW]` `docs/walkthrough/history/14_Full_Stack_Audit_And_Bug_Fixes.md` — Walkthrough of all audit findings and fixes.

## Verification Details

- **Client**: `npm run build --prefix client` (`tsc -b && vite build`) passed with exit code `0`.
- **Server**: `node --check` passed on all `.js` files under `server/src/` with exit code `0`.
- **AI Service**: `ai-service\.venv\Scripts\python -m compileall -q ai-service\app` passed with exit code `0`.
