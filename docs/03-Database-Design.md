# Microcosm Database Design

Version: 1.0 Draft  
Status: Data Model Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines Microcosm's database model for V1 and the future AI knowledge layer. MongoDB Atlas is the product source of truth. Qdrant stores vectors. Cloudinary stores images. Redis is planned for background jobs.

---

## 2. Data Ownership Principle

User content and AI-derived knowledge are separate.

User notes, blocks, images, and workspace data are source-of-truth content. Embeddings, summaries, keywords, and relationships are derived data that can be regenerated.

---

## 3. Core Entity Model

```text
User
  -> Workspace
      -> Notebook
          -> Section
              -> Page
                  -> Block
```

Future entities:

```text
Document
ChatSession
ChatMessage
KnowledgeChunk
FileAsset
WorkspaceMember
```

---

## 4. MongoDB Collections

### users

```json
{
  "_id": "ObjectId",
  "name": "Aditya Kumar Singh",
  "email": "aditya@example.com",
  "passwordHash": "...",
  "avatarUrl": "...",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Indexes:

- unique email

---

### refresh_tokens

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "tokenHash": "...",
  "expiresAt": "Date",
  "revokedAt": null,
  "createdAt": "Date"
}
```

Purpose: HTTP-only cookie refresh flow.

---

### workspaces

```json
{
  "_id": "ObjectId",
  "ownerId": "ObjectId",
  "name": "College",
  "description": "Study workspace",
  "icon": "graduation-cap",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Indexes:

- ownerId
- ownerId + updatedAt

---

### notebooks

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "ownerId": "ObjectId",
  "title": "Operating Systems",
  "description": "OS notes",
  "position": 1000,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Indexes:

- workspaceId
- workspaceId + position

---

### sections

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "notebookId": "ObjectId",
  "title": "Process Management",
  "position": 1000,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Indexes:

- notebookId
- notebookId + position

---

### pages

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "notebookId": "ObjectId",
  "sectionId": "ObjectId",
  "title": "Deadlock",
  "emoji": "",
  "status": "active",
  "knowledgeStatus": "pending",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Indexes:

- sectionId
- workspaceId + updatedAt
- title text index later

---

### page_blocks

Blocks may be stored separately instead of embedded in pages to support larger pages, block-level AI, versioning, and collaboration.

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "pageId": "ObjectId",
  "type": "paragraph",
  "content": "Binary Search works on sorted arrays.",
  "properties": {},
  "position": 1000,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Supported V1 types:

- heading
- paragraph
- code
- checklist
- quote
- image

---

### file_assets

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "ownerId": "ObjectId",
  "provider": "cloudinary",
  "resourceType": "image",
  "url": "https://...",
  "publicId": "cloudinary_public_id",
  "filename": "diagram.png",
  "mimeType": "image/png",
  "size": 123456,
  "createdAt": "Date"
}
```

---

### chat_sessions

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "userId": "ObjectId",
  "scope": {
    "type": "workspace",
    "notebookId": null,
    "pageId": null
  },
  "title": "Deadlock explanation",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

### chat_messages

```json
{
  "_id": "ObjectId",
  "sessionId": "ObjectId",
  "workspaceId": "ObjectId",
  "role": "user",
  "content": "Explain deadlock",
  "sources": [],
  "createdAt": "Date"
}
```

---

### knowledge_chunks

This stores metadata for chunks. The vector itself lives in Qdrant.

```json
{
  "_id": "ObjectId",
  "workspaceId": "ObjectId",
  "pageId": "ObjectId",
  "blockIds": ["ObjectId"],
  "chunkText": "Deadlock occurs when...",
  "vectorId": "qdrant_point_id",
  "embeddingModel": "text-embedding-model",
  "status": "indexed",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## 5. Qdrant Payload Design

Each vector point should include enough metadata for filtering and citation.

```json
{
  "id": "chunk_id_or_uuid",
  "vector": [0.12, -0.33],
  "payload": {
    "workspaceId": "...",
    "notebookId": "...",
    "sectionId": "...",
    "pageId": "...",
    "chunkId": "...",
    "sourceTitle": "Deadlock",
    "contentType": "note_block"
  }
}
```

Always filter by workspaceId. Later, filter by notebook/page scope.

---

## 6. Deletion Rules

Deleting a page should:

- Soft delete the page initially
- Remove or mark page blocks inactive
- Delete associated knowledge chunks
- Delete Qdrant vectors for those chunks

Deleting an image block should:

- Remove block reference
- Optionally delete Cloudinary asset if no other references exist

---

## 7. Future Data Models

Future collections may include:

- knowledge_edges
- revision_items
- flashcards
- quizzes
- document_uploads
- background_jobs
- audit_logs
- workspace_members

---

## 8. Open Decisions

- Store page blocks embedded in pages for fast MVP or separate collection from day one?
- Use soft deletes everywhere from V1?
- Add page version history in V1 or V2?
- Use MongoDB Atlas Search for keyword search later?
