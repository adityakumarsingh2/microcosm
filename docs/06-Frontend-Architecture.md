# Microcosm Frontend Architecture

Version: 1.0 Draft  
Status: Frontend Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines the frontend architecture for Microcosm. The frontend should provide a fast, focused, AI-native knowledge workspace using React, TypeScript, Tiptap, and TanStack Query.

---

## 2. Frontend Stack

Recommended V1 stack:

- React
- TypeScript
- Vite
- Tiptap editor
- TanStack Query
- React Router
- Zustand or Context for lightweight UI state
- Tailwind CSS or a carefully managed CSS system
- Lucide React icons

---

## 3. Frontend Principles

- The editor is the heart of the product.
- AI should feel integrated, not bolted on.
- Navigation should make workspace hierarchy obvious.
- The UI should be quiet, focused, and knowledge-work oriented.
- Avoid marketing-style layouts inside the app.
- Prefer dense but readable interfaces.
- Keep AI actions close to the content they affect.

---

## 4. Application Shell

```text
+------------------------------------------------------+
| Top Bar                                              |
+------------------+----------------------+------------+
| Sidebar          | Main Editor          | Companion  |
| Workspaces       | Page Content         | AI Context |
| Notebooks        |                      |            |
| Sections         |                      |            |
+------------------+----------------------+------------+
```

### Sidebar

- Dashboard
- Search
- Workspaces
- Notebook tree
- Settings

### Main Editor

- Page title
- Tiptap editor
- Slash commands
- Inline block actions

### Companion Sidebar

- Ask AI
- Page summary
- Related notes
- Sources
- Recent conversations

---

## 5. Suggested Folder Structure

```text
src/
  app/
    router.tsx
    providers.tsx
  modules/
    auth/
    workspace/
    notebook/
    section/
    page/
    editor/
    ai-companion/
    search/
    upload/
  shared/
    components/
    hooks/
    lib/
    api/
    types/
    utils/
  styles/
```

Feature modules should own their own UI, hooks, and API calls when practical.

---

## 6. Server State

Use TanStack Query for server state.

Examples:

- useWorkspaces
- useNotebooks
- useSections
- usePage
- useUpdatePage
- useAiChat
- useSearch

Use optimistic updates carefully for editor saves.

---

## 7. Editor Architecture

Use Tiptap as the editor engine.

V1 editor capabilities:

- Paragraph
- Heading
- Code block
- Checklist
- Quote/callout
- Image block
- Basic marks: bold, italic, code
- Slash command menu

Future capabilities:

- Tables
- Math
- AI generated blocks
- Block references
- Comments
- Collaboration

---

## 8. Image Upload UX

Supported V1 interactions:

- Paste image into editor
- Drag image into page
- Upload through slash command

Flow:

```text
User inserts image
  -> frontend requests upload signature/config from Node
  -> upload to Cloudinary
  -> Node stores asset metadata
  -> editor inserts image block
```

---

## 9. AI Companion UX

The Companion is a right sidebar, not just a floating chatbot.

V1 sections:

- Ask anything
- Current page context
- Sources from latest answer
- Related notes placeholder
- Recent chat history

The Companion should become context-aware over time.

---

## 10. Routing

Suggested routes:

```text
/login
/register
/app
/app/workspaces/:workspaceId
/app/workspaces/:workspaceId/notebooks/:notebookId
/app/pages/:pageId
/app/search
/settings
```

---

## 11. Error and Loading States

Every major view needs:

- Loading state
- Empty state
- Error state
- Permission denied state

Editor autosave states:

- Saved
- Saving
- Failed to save
- Offline later

AI states:

- Thinking
- Retrieving notes
- Generating answer
- Provider unavailable

---

## 12. Future Frontend Features

- Streaming AI responses
- Knowledge graph view
- PDF viewer
- OCR status display
- Revision dashboard
- Flashcards
- Workspace collaboration
- Command palette
