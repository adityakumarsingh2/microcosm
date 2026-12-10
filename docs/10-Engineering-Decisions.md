# Microcosm Engineering Decisions

Version: 1.0 Draft  
Status: Decision Log  
Date: July 20, 2026

---

## EDR-001: Product Category

Decision: Position Microcosm as an AI-native Knowledge Operating System.

Reason: The product is broader than note-taking. It includes notes, AI retrieval, knowledge growth, future documents, and a Companion experience.

Status: Accepted

---

## EDR-002: Product Name

Decision: Use Microcosm as the product name.

Reason: A microcosm is a small world representing a larger one. This matches the idea of a user's complete world of knowledge inside one product.

Status: Accepted

---

## EDR-003: Hybrid Architecture

Decision: Use Node.js for the product backend and Python FastAPI for AI/RAG.

Reason: Node.js is strong for product APIs, auth, workspaces, and frontend integration. Python has the stronger AI ecosystem for RAG, embeddings, OCR, document parsing, and experimentation.

Trade-off: Two backend services increase operational complexity.

Status: Accepted

---

## EDR-004: Frontend Calls Node, Not Python

Decision: The frontend should generally call Node.js only. Node calls Python internally.

Reason: Node enforces authentication, authorization, workspace permissions, rate limits, and ownership before AI processing.

Status: Accepted

---

## EDR-005: Tiptap Editor

Decision: Use Tiptap for the editor.

Reason: Tiptap is open source, headless, React-friendly, extensible, and appropriate for custom AI workflows.

Alternatives: Lexical, Slate, Quill, CKEditor.

Status: Accepted

---

## EDR-006: Block-Based Content Model

Decision: Store note content as structured blocks rather than raw HTML.

Reason: Blocks support RAG, AI editing, citations, future collaboration, versioning, block references, and knowledge graph extraction.

Status: Accepted

---

## EDR-007: Include Image Blocks in V1

Decision: V1 should include image insertion/upload/paste support.

Reason: Images are essential to knowledge capture for students, developers, and researchers. AI understanding of images can come later.

Status: Accepted

---

## EDR-008: Cloudinary for V1 Storage

Decision: Use Cloudinary for V1 image storage.

Reason: Cloudinary is easy for image uploads, transformations, and thumbnails. S3/Supabase can be reconsidered when PDFs and larger assets become central.

Status: Accepted

---

## EDR-009: MongoDB Atlas as Product Database

Decision: Use MongoDB Atlas for V1 product data.

Reason: The product data is document-oriented: workspaces, pages, blocks, chat sessions, and metadata fit MongoDB well for rapid development.

Status: Accepted

---

## EDR-010: Qdrant for Vector Database

Decision: Use Qdrant for vector search.

Reason: Qdrant is production-capable, has strong filtering support, and works well with Python RAG systems.

Status: Accepted

---

## EDR-011: Separate User Content and Knowledge Layer

Decision: Keep user content separate from AI-derived metadata.

Reason: Embeddings, summaries, keywords, and relationships are derived and should be regenerated without modifying source notes.

Status: Accepted

---

## EDR-012: Background Jobs Are Required Eventually

Decision: Plan for Redis + BullMQ/background workers.

Reason: Embeddings, OCR, PDF parsing, thumbnails, AI summaries, and knowledge graph extraction should not block user requests.

Status: Accepted

---

## EDR-013: Authentication Token Strategy

Decision: Use short-lived access tokens and refresh tokens in HTTP-only cookies. Do not store access tokens in localStorage.

Reason: This reduces token exposure risk in browser environments.

Status: Accepted

---

## EDR-014: Gemini Initially

Decision: Use Gemini as the initial LLM provider.

Reason: The developer is already using Google AI Studio and Gemini Flash. Provider-specific logic should remain isolated so the product can later support OpenAI, Claude, or local models.

Status: Accepted

---

## EDR-015: Modular Architecture

Decision: Use feature-based modular architecture across frontend and backend.

Reason: Microcosm will grow across many product areas. Modular architecture keeps feature boundaries clearer than root-level controllers/services/routes as the codebase scales.

Status: Accepted

---

## Future Decisions Needed

- Express vs NestJS after MVP
- Embedded page blocks vs separate page_blocks collection from day one
- Queue implementation timing
- Embedding provider choice
- Deployment platform final choice
- Streaming protocol: SSE vs WebSocket
- Long-term storage: Cloudinary vs S3/Supabase for all assets
