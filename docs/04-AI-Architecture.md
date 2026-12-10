# Microcosm AI Architecture

Version: 1.0 Draft  
Status: AI Foundation  
Date: July 20, 2026

---

## 1. Purpose

This document defines the AI architecture for Microcosm, including RAG, embeddings, prompt orchestration, AI Companion behavior, and the division of responsibilities between Node.js and Python.

---

## 2. AI Philosophy

Microcosm's AI is both an Assistant and a Companion.

Assistant:

- User explicitly asks for help.
- AI answers, explains, summarizes, or edits.

Companion:

- AI works quietly in the background.
- It indexes knowledge, finds relationships, and eventually surfaces insights.

The AI should not feel bolted onto the product. It should feel woven into the knowledge workflow.

---

## 3. Service Boundary

Node.js owns product state and permissions. Python owns AI intelligence.

```text
Frontend
  -> Node.js Product Backend
      -> Python FastAPI AI Service
          -> Qdrant
          -> Gemini
```

The frontend should generally never call Python directly.

---

## 4. Python AI Service Modules

```text
app/
  main.py
  api/
    internal_chat_routes.py
    internal_index_routes.py
  services/
    rag_service.py
    embedding_service.py
    chunking_service.py
    prompt_service.py
    llm_service.py
    citation_service.py
    summary_service.py
    ocr_service.py
  providers/
    gemini_provider.py
    qdrant_provider.py
  prompts/
    chat_v1.py
    summarize_v1.py
    explain_v1.py
  schemas/
    chat.py
    indexing.py
    retrieval.py
  workers/
    embedding_worker.py
```

---

## 5. RAG Ingestion Pipeline

Triggered when page content is created or updated.

```text
Page blocks saved in MongoDB
  -> Node sends indexing request or schedules job
  -> Python receives page/block data
  -> Extract indexable text blocks
  -> Chunk text
  -> Generate embeddings
  -> Store vectors in Qdrant
  -> Return chunk metadata to Node
  -> Node stores knowledge_chunks metadata in MongoDB
```

V1 may start with synchronous indexing after saves for simplicity. Production architecture should move to background jobs.

---

## 6. RAG Query Pipeline

```text
User question
  -> Node validates auth and scope
  -> Node calls Python /internal/ai/chat
  -> Python embeds question
  -> Python searches Qdrant with workspace filters
  -> Python retrieves top K chunks
  -> Python builds prompt
  -> Python calls Gemini
  -> Python formats answer and citations
  -> Node stores chat messages
  -> Frontend renders answer
```

---

## 7. Retrieval Scope

AI questions must support scopes.

```json
{
  "scope": {
    "type": "workspace",
    "workspaceId": "...",
    "notebookId": null,
    "sectionId": null,
    "pageId": null
  }
}
```

Supported V1 scopes:

- workspace
- notebook
- page

Future scopes:

- section
- selected blocks
- uploaded document set
- cross-workspace if user explicitly allows

---

## 8. Chunking Strategy

V1 should chunk from structured blocks.

Rules:

- Ignore image blocks for V1 RAG.
- Use heading blocks as context anchors.
- Combine small nearby paragraph blocks.
- Keep chunks focused enough for citation.
- Preserve pageId and blockIds.

Initial target:

- 400-800 tokens per chunk
- 10-20% overlap when needed

---

## 9. Embedding Strategy

V1 may use a managed embedding provider for speed. Later, evaluate local/open-source embeddings for cost control.

Requirements:

- Same embedding model for documents and queries
- Store embedding model version in metadata
- Regenerate embeddings when model changes
- Filter vectors by workspaceId

Potential choices:

- Gemini embeddings
- Sentence Transformers
- BGE models
- Nomic embeddings

---

## 10. Prompt Strategy

Prompts are product assets and should be versioned.

Prompt responsibilities:

- Define Microcosm's identity
- Instruct the model to use context first
- Require citations when context is used
- Avoid hallucination
- Say when notes do not contain enough information
- Keep tone clear, helpful, and learning-focused

Prompt files:

```text
prompts/
  chat_v1.py
  summarize_v1.py
  explain_v1.py
```

---

## 11. Citation Strategy

Every retrieved chunk should preserve source metadata.

Citation fields:

- workspaceId
- notebook title
- section title
- page title
- pageId
- blockIds
- chunkId

Answer response should include:

```json
{
  "answer": "...",
  "sources": [
    {
      "pageId": "...",
      "pageTitle": "Deadlock",
      "snippet": "Deadlock occurs when..."
    }
  ]
}
```

---

## 12. AI Safety and Limitations

Microcosm should be honest about source grounding.

Rules:

- If answer is from notes, cite sources.
- If notes are insufficient, say so.
- Do not pretend to remember unavailable context.
- Do not expose one user's data to another user.
- Do not train global models on user notes by default.

---

## 13. Background AI Jobs

Future AI processing should be asynchronous.

Jobs:

- index_page
- reindex_page
- summarize_page
- extract_image_text
- parse_pdf
- generate_thumbnail
- extract_entities
- build_knowledge_edges

Redis + BullMQ can be used from Node for job orchestration. Python workers can process AI-heavy tasks.

---

## 14. Future AI Features

- OCR for image blocks
- PDF RAG
- Knowledge graph
- Related notes
- AI revision reminders
- Flashcards
- Quiz generation
- Knowledge gaps
- Daily learning digest
- Agentic research workflows
