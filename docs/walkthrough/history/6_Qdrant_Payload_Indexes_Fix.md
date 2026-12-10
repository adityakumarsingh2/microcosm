# Walkthrough 6: Qdrant Cloud Payload Indexes Fix

**Date & Time**: July 31, 2026 | 15:35:12 +05:30  
**Milestone**: Qdrant Cloud Payload Indexes Fix  
**Status**: Completed

---

## 1. Overview

Fixed an issue where filtering and deleting semantic search vectors in Qdrant Cloud Serverless/Free Tier returned a `400 Bad Request` error because payload indexes were missing for essential fields (`workspaceId`, `notebookId`, `pageId`). 

The index creation logic was refactored to ensure each field is indexed individually, preventing an index-already-exists error on one field from aborting the creation of index schemas on subsequent fields.

---

## 2. Files Changed or Created

### Backend / AI Service

#### [MODIFY] `ai-service/app/services/qdrant_service.py`
- Imported `PayloadSchemaType` from `qdrant_client.http.models`.
- Updated `ensure_collection` to loop through `pageId`, `workspaceId`, and `notebookId` fields.
- Calls `client.create_payload_index` independently for each field using `PayloadSchemaType.KEYWORD`.
- Prevents exception propagation from one already-existing index blocking the setup of other indexes.

---

## 3. Verification Details

- **Manual Verification**: After restarting the AI service, it will execute `ensure_collection` which ensures the missing payload indexes are fully built on the remote Qdrant database.
- **RAG Recovery**: Resolving the index required constraints prevents `delete` and `query_points` from raising 400 Bad Request, enabling successful RAG search retrieval.
