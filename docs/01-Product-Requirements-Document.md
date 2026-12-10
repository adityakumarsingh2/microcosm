# Microcosm Product Requirements Document

Version: 1.0 Draft  
Status: Product Foundation  
Prepared for: Microcosm  
Category: AI-native Knowledge Operating System  
Date: July 20, 2026

---

## 1. Executive Summary

Microcosm is an AI-native Knowledge Operating System designed to help users capture, organize, retrieve, and grow personal knowledge inside one connected workspace. It begins as a structured note-taking platform with workspaces, notebooks, sections, pages, a block-based editor, image support, semantic search, and AI-powered question answering over user notes.

The long-term vision is not to build another note-taking app. Microcosm should become a living second brain where notes, images, documents, conversations, and learning history continuously become searchable, connected, and useful through AI.

Most note-taking tools store information. Microcosm should understand information.

The first version will focus on a disciplined MVP:

- User authentication
- Workspace, notebook, section, and page hierarchy
- Block-based rich text editor
- Image blocks
- Basic search
- AI Companion
- Basic RAG over written notes
- Chat history

Future versions will expand into PDF ingestion, OCR, knowledge graphs, revision reminders, flashcards, proactive AI insights, cross-notebook reasoning, and personalized learning workflows.

---

## Architecture Update: Hybrid Product + AI Backend

Microcosm will use a hybrid architecture.

The Node.js backend owns the product: authentication, users, workspaces, notebooks, sections, pages, blocks, permissions, chat sessions, upload coordination, and user-facing APIs.

The Python FastAPI backend owns AI intelligence: RAG, embeddings, chunking, prompt building, AI Companion orchestration, OCR later, PDF parsing later, summaries, and LLM provider coordination.

The frontend should generally call Node.js, not Python directly. Node.js enforces authentication, authorization, workspace permissions, rate limits, and ownership before forwarding internal AI requests to Python.

Official architecture principle:

> Node.js runs Microcosm as a product. Python powers Microcosm as an AI system.

Core stack:

```text
React + TypeScript + Tiptap
        |
        v
Node.js / Express Product Backend
        |
        v
Python / FastAPI AI Service
        |
        +--> MongoDB Atlas
        +--> Qdrant
        +--> Cloudinary
        +--> Redis + BullMQ later
        +--> Gemini initially
```

---

## 2. Vision

Build an AI-native Knowledge Operating System that transforms a user's personal knowledge into an intelligent, connected, searchable second brain that grows with them.

Microcosm should feel like a complete world of knowledge inside one product: small enough to be personal, large enough to contain everything the user learns, writes, stores, and thinks through.

---

## 3. Mission

Every note should continue working for the user long after it is written.

Users often create notes, save documents, take screenshots, write ideas, and collect resources, but most of that knowledge becomes passive. It is stored but not revisited, connected, or used. Microcosm's mission is to make personal knowledge active.

The product should help users:

- Capture knowledge naturally
- Organize it clearly
- Search it semantically
- Ask questions from it
- Discover relationships between ideas
- Revisit what matters
- Learn from their own knowledge base

---

## 4. Product Positioning

Product name: Microcosm  
Product category: AI-native Knowledge Operating System  
Suggested tagline: Your knowledge. Connected. Alive.

Microcosm is not positioned as a generic notes app, chatbot, or PDF chat tool. It is positioned as an intelligent personal knowledge system.

The product should be described as:

> Microcosm is an AI-native Knowledge Operating System that helps students, researchers, writers, and knowledge workers turn their notes into an intelligent, searchable, connected second brain.

---

## 5. Problem Statement

People are surrounded by fragmented knowledge.

Students have class notes, PDFs, screenshots, handwritten material, web resources, and AI chat history. Developers have documentation, code snippets, architecture decisions, bugs, screenshots, and learning notes. Researchers have papers, highlights, summaries, citations, and evolving ideas. Writers have drafts, references, outlines, and scattered inspirations.

Current workflows are fragmented across many tools:

- OneNote for note-taking
- Notion for workspace organization
- Google Docs for writing
- PDFs for research
- ChatGPT or Gemini for AI help
- NotebookLM for document Q&A
- Obsidian for knowledge graphs
- File storage for images and screenshots

The result is a broken knowledge experience. Users often remember that they learned something, but cannot remember where it lives, how it relates to other knowledge, or how to use it later.

The core problem:

> Personal knowledge is captured, but not continuously understood, connected, or made useful.

---

## 6. Target Users

Microcosm can eventually serve many user groups, but the MVP should optimize for students and self-learners first.

### Primary Users

Students and self-learners who take structured notes, study technical subjects, revise concepts, and want AI assistance grounded in their own knowledge.

### Secondary Users

Developers who maintain learning notes, architecture notes, code snippets, documentation references, and project knowledge.

### Future Users

- Researchers
- Teachers
- Writers
- Professionals
- Teams
- Companies

V1 should not try to satisfy everyone. It should provide an excellent knowledge capture and AI retrieval experience for focused individual users.

---

## 7. Product Philosophy

Microcosm is built around five product pillars.

### 7.1 Capture Knowledge

Users should be able to quickly capture thoughts, notes, explanations, images, and structured content.

### 7.2 Organize Knowledge

Knowledge should be organized using a clear hierarchy:

Workspace -> Notebook -> Section -> Page -> Blocks

### 7.3 Understand Knowledge

AI should help summarize, explain, classify, and interpret user knowledge.

### 7.4 Retrieve Knowledge

Users should be able to search by meaning, not only by exact keywords.

### 7.5 Grow Knowledge

Over time, Microcosm should help users revise, connect, test, and deepen their understanding.

---

## 8. Core Differentiation

Microcosm should not compete by being "OneNote plus AI" or "NotebookLM plus notes." Its differentiation is the combination of structured note-taking and a continuously evolving AI knowledge layer.

Existing products solve parts of the problem:

- NotebookLM is strong for source-grounded Q&A, but weak as a full note-taking workspace.
- OneNote is strong for notes, but weak for deep RAG and semantic understanding.
- Notion is strong for workspaces and pages, but AI is not a dedicated citation-first personal knowledge engine.
- Obsidian is powerful for knowledge graphs, but AI workflows usually require plugins and configuration.

Microcosm's unique angle:

> A place where user-created notes automatically become part of an AI-understandable knowledge system.

---

## 9. MVP Scope

The MVP must stay focused. The goal is not to build every future idea. The goal is to validate the core experience:

> Write organized notes, then ask AI questions from those notes.

### In Scope for MVP

- Authentication
- Workspace creation
- Notebook creation
- Section creation
- Page creation
- Block-based editor
- Text blocks
- Heading blocks
- Code blocks
- Checklist blocks
- Quote/callout blocks
- Image blocks
- Basic page search
- AI Companion panel
- Basic RAG over text notes
- Chat with current workspace or selected notebook
- Source citations from retrieved pages/blocks
- Chat history

### Out of Scope for MVP

- PDF upload
- OCR
- Handwriting recognition
- Voice notes
- Real-time collaboration
- Mobile app
- Offline sync
- Knowledge graph UI
- Flashcards
- Quiz generation
- Spaced repetition
- Payment system
- Team workspaces
- Browser extension

These are important, but they should not distract from the first core experience.

---

## 10. Information Architecture

Microcosm's core content model:

```text
User
  -> Workspace
      -> Notebook
          -> Section
              -> Page
                  -> Blocks
```

### User

A person with an account. Owns or belongs to one or more workspaces.

### Workspace

The top-level knowledge world. A workspace may represent college, personal learning, a startup, research, writing, or a future team.

### Notebook

A major knowledge category inside a workspace. Examples:

- Operating Systems
- Machine Learning
- Startup Ideas
- Research Papers

### Section

A subdivision inside a notebook. Examples:

- Process Management
- Memory Management
- Neural Networks
- Product Strategy

### Page

A specific note or document inside a section.

### Block

The smallest editable content unit inside a page.

---

## 11. Block-Based Editor

Microcosm should use a block-based editor architecture instead of storing pages as raw HTML.

### Decision

Use structured blocks as the internal content format.

Example:

```json
[
  {
    "id": "block_1",
    "type": "heading",
    "content": "Binary Search"
  },
  {
    "id": "block_2",
    "type": "paragraph",
    "content": "Binary Search works on sorted arrays."
  },
  {
    "id": "block_3",
    "type": "code",
    "language": "cpp",
    "content": "int binarySearch(...) { }"
  }
]
```

### Rationale

Blocks are better for:

- AI editing
- Semantic chunking
- RAG
- Version history
- Real-time collaboration later
- Drag-and-drop editing
- Block references
- Knowledge graph extraction
- Future AI-generated blocks

### Editor Technology

Tiptap is the recommended editor for V1 because it is:

- Open source
- Headless
- React-friendly
- Extensible
- Built on ProseMirror
- Suitable for custom AI interactions
- Capable of rich text, images, code blocks, and slash commands

---

## 12. Image Blocks

Image support should be included in V1 as a capture feature.

Users should be able to:

- Upload images from device
- Paste images from clipboard
- Insert images into pages
- Resize images
- Delete images
- Store images as blocks

V1 AI does not need to understand images. Image understanding, OCR, captions, and image embeddings can be added later.

### V1 Image Block Example

```json
{
  "id": "block_9",
  "type": "image",
  "url": "https://storage.microcosm.app/images/example.png",
  "metadata": {
    "alt": "",
    "width": 720,
    "height": 420,
    "aiProcessingStatus": "not_started"
  }
}
```

### Future Image Pipeline

```text
Image Upload
  -> Store Image
  -> Generate Thumbnail
  -> OCR
  -> Caption Generation
  -> Embedding
  -> Knowledge Layer
```

---

## 13. AI Philosophy

Microcosm's AI should be both an Assistant and a Companion.

### AI Assistant

The Assistant responds when the user explicitly asks for help.

Examples:

- Ask a question from notes
- Summarize selected text
- Explain a concept
- Improve a paragraph
- Generate examples

### AI Companion

The Companion works quietly in the background and surfaces useful insights.

Examples:

- Related notes
- Suggested summaries
- Future revision reminders
- Knowledge gaps
- Cross-notebook connections

The Companion should interrupt rarely, but when it does, the suggestion should be valuable.

### Principle

AI should not feel like a separate feature. It should feel like the operating system itself.

---

## 14. AI Companion UX

The AI Companion should live in a context-aware right sidebar.

It should adapt based on what the user is doing.

### While Writing

- Ask AI
- Improve selected text
- Related notes
- Suggested tags

### While Reading

- Page summary
- Key concepts
- Related pages
- Ask about this page

### While Searching

- Semantic results
- Suggested follow-up questions
- Related topics

### V1 Companion Sections

- Ask anything
- Page summary
- Related notes
- Sources used in answer
- Recent AI conversations

---

## 15. Search

V1 should include basic search, with semantic search added through the RAG pipeline.

Search types:

- Keyword search over page titles and text
- Semantic search over embedded note chunks

Examples of desired semantic queries:

- "Where did I write about divide and conquer?"
- "Show everything related to recursion."
- "What did I study yesterday about deadlocks?"

---

## 16. RAG Model

RAG stands for Retrieval-Augmented Generation.

Microcosm's RAG model allows AI to answer using the user's own notes instead of relying only on the model's training data.

### Ingestion Flow

```text
User creates or updates page
  -> Extract text blocks
  -> Convert blocks into chunks
  -> Generate embeddings
  -> Store embeddings in vector database
  -> Mark page knowledge layer as ready
```

### Query Flow

```text
User asks question
  -> Generate question embedding
  -> Search vector database
  -> Retrieve top relevant chunks
  -> Build augmented prompt
  -> Send prompt to LLM
  -> Return answer with citations
```

### Important Principle

User content and AI-generated knowledge are separate.

The page content is the source of truth. Embeddings, summaries, keywords, and relationships are derived knowledge. If the AI layer needs to be regenerated later, user notes should not be touched.

---

## 17. Knowledge Layer

The Knowledge Layer is an invisible AI metadata layer built from user content.

It may include:

- Embeddings
- Chunk IDs
- Summaries
- Keywords
- Entities
- Related notes
- Source references
- Revision metadata
- Future knowledge graph edges

### Knowledge Layer Responsibilities

- Support semantic search
- Support RAG
- Support citations
- Enable future knowledge graph features
- Allow AI regeneration without modifying original notes

### Example

```json
{
  "pageId": "page_123",
  "blockId": "block_456",
  "chunkText": "Deadlock occurs when processes wait indefinitely...",
  "embeddingId": "vec_789",
  "keywords": ["deadlock", "operating systems", "process"],
  "summary": "Explains deadlock in operating systems.",
  "source": {
    "workspaceId": "workspace_1",
    "notebookId": "notebook_os",
    "sectionId": "section_processes",
    "pageId": "page_deadlock"
  }
}
```

---

## 18. Technical Architecture

High-level architecture:

```text
Frontend
  React + TypeScript + Tiptap Editor
       |
       v
Product Backend
  Node.js + Express
       |
       +--> MongoDB
       |      Users, workspaces, notebooks, sections, pages, blocks
       |
       +--> Vector Database
       |      Embeddings and similarity search
       |
       +--> File Storage
       |      Images and future PDFs
       |
       +--> LLM Provider
              Gemini API initially
```

### Storage Responsibilities

MongoDB:

- Users
- Workspaces
- Notebooks
- Sections
- Pages
- Blocks
- Chats
- Metadata

Vector Database:

- Embeddings
- Chunk IDs
- Similarity indexes

File Storage:

- Images
- Future PDFs
- Future audio/video files

---

## 19. Backend Architecture

Use feature-based modular architecture.

Proposed structure:

```text
src/
  config/
  shared/
    errors/
    logger/
    responses/
    utils/
  modules/
    auth/
    users/
    workspaces/
    notebooks/
    sections/
    pages/
    editor/
    upload/
    ai/
    rag/
    search/
```

Each module should own its route, controller, service, validation, and model where applicable.

Example:

```text
modules/pages/
  page.model.js
  page.route.js
  page.controller.js
  page.service.js
  page.validation.js
```

### Backend Principles

- Keep controllers thin
- Keep business logic in services
- Do not call external APIs directly from controllers
- Keep provider-specific AI logic isolated
- Use centralized error handling
- Use consistent API response formats
- Use API versioning from the beginning

---

## 20. AI Architecture

AI should be orchestrated through an LLM service layer instead of calling Gemini directly from feature modules.

Suggested AI module:

```text
modules/ai/
  llm.service.js
  gemini.service.js
  prompt.service.js
  prompts/
    chat.prompt.js
    summarize.prompt.js
    explain.prompt.js
```

### LLM Service Responsibilities

- Receive AI requests from product modules
- Select prompt type
- Add memory and context
- Call RAG service when needed
- Call provider service
- Return normalized AI response

### Gemini Service Responsibilities

- Know Gemini SDK details
- Know model names
- Call Gemini APIs
- Normalize Gemini responses

No other module should depend directly on Google SDK details.

---

## 21. Prompt Architecture

Prompts should be treated as first-class product assets.

V1 can store prompts in code, but they should be organized by feature.

Future versions may support prompt versioning:

```text
chat.v1.prompt.js
chat.v2.prompt.js
resume.v1.prompt.js
```

### Default Chat Prompt Direction

Microcosm should answer as a focused knowledge companion, not as a generic chatbot.

The assistant should:

- Answer using provided context when available
- Cite sources when retrieved from notes
- Say when the answer is not found in notes
- Explain clearly and simply
- Support students and self-learners
- Avoid pretending to know private user context that was not retrieved

---

## 22. Functional Requirements

### Authentication

- Users can sign up
- Users can log in
- Users can log out
- Protected routes require authentication
- User data must be scoped to the authenticated user

### Workspaces

- User can create a workspace
- User can rename a workspace
- User can delete a workspace
- User can view all workspaces they own

### Notebooks

- User can create notebooks inside a workspace
- User can rename notebooks
- User can delete notebooks
- User can view notebooks inside a workspace

### Sections

- User can create sections inside a notebook
- User can rename sections
- User can delete sections
- User can reorder sections later

### Pages

- User can create pages inside sections
- User can edit page title
- User can edit page content
- User can delete pages
- User can search pages

### Editor

- User can write rich text
- User can create headings
- User can create paragraphs
- User can create code blocks
- User can create checklists
- User can insert images
- User can save page content as structured blocks

### AI Companion

- User can ask questions from notes
- AI retrieves relevant note chunks
- AI generates an answer
- AI returns source citations when possible
- User can view chat history

---

## 23. Non-Functional Requirements

### Performance

- Editor should feel instant for normal page sizes
- Page saves should be fast and non-blocking where possible
- RAG processing should not block the user's writing experience
- AI response latency should be acceptable for MVP, with streaming added later

### Reliability

- User notes must not be lost
- AI failures must not break page editing
- If embedding generation fails, the page should still be saved

### Scalability

- Architecture should support multiple workspaces per user
- Architecture should support future team workspaces
- Vector storage should be separable from MongoDB
- Background processing should be supported later

### Security

- API keys must never be exposed to the frontend
- User data must be isolated by user and workspace
- Uploaded images must be access-controlled
- Notes must not be used to train global AI models

### Privacy

Default privacy principle:

> User knowledge belongs to the user.

Microcosm should not use user notes to improve global models unless explicit opt-in is added in the future.

---

## 24. MVP User Journey

### First-Time User Flow

```text
Sign up
  -> Create first workspace
  -> Create first notebook
  -> Create first section
  -> Create first page
  -> Write notes
  -> Ask AI about notes
```

The first note-taking experience should happen quickly. The product should avoid leaving users on an empty dashboard.

### Returning User Flow

```text
Open dashboard
  -> Continue recent page
  -> View workspace
  -> Search notes
  -> Ask Companion
```

---

## 25. Dashboard

V1 dashboard should be useful, not overloaded.

Suggested dashboard sections:

- Recent workspaces
- Recent pages
- Continue writing
- Ask Companion
- Search

Future dashboard sections:

- Learning insights
- Revision suggestions
- Newly connected notes
- Knowledge gaps

---

## 26. Success Metrics

### Product Metrics

- Users create their first note within 5 minutes
- Users create more than one page
- Users return to notes after first session
- Users ask AI questions from their notes
- Users use search or Companion repeatedly

### Technical Metrics

- Page save success rate
- AI request success rate
- Average AI response time
- Embedding job success rate
- Search latency

### MVP Validation Signal

The MVP is successful if users say:

> I can write my notes here and ask questions from them later. This feels more useful than my normal notes app.

---

## 27. Roadmap

### V1: Structured Notes + Basic RAG

- Auth
- Workspace hierarchy
- Block editor
- Image blocks
- Basic search
- AI Companion
- RAG over text notes
- Source citations

### V2: Document Intelligence

- PDF upload
- PDF parsing
- OCR for images
- Better file storage
- Background processing
- AI summaries for documents

### V3: Knowledge Discovery

- Related notes
- Automatic tags
- Knowledge graph
- Cross-notebook reasoning
- Entity extraction

### V4: Learning System

- Flashcards
- Quiz generation
- Revision reminders
- Spaced repetition
- Knowledge gap detection

### V5: Agentic Knowledge OS

- Proactive AI Companion
- Daily learning brief
- Research assistant workflows
- Project-aware knowledge memory
- Multi-modal knowledge ingestion

---

## 28. Risks and Trade-offs

### Risk: Scope Creep

Microcosm has many exciting future possibilities. The MVP must stay focused.

Mitigation:

- Strict MVP feature list
- Move advanced features to roadmap
- Build core writing and AI retrieval experience first

### Risk: Editor Complexity

Rich editors are hard to build.

Mitigation:

- Use Tiptap instead of building a custom editor engine
- Start with limited block types
- Add advanced blocks incrementally

### Risk: AI Cost

RAG requires embeddings and LLM calls.

Mitigation:

- Generate embeddings only when content changes
- Cache frequent responses later
- Retrieve only top relevant chunks
- Use cost-effective models initially

### Risk: Poor AI Accuracy

AI may hallucinate or answer beyond available notes.

Mitigation:

- Use source-grounded prompts
- Include citations
- Ask AI to say when context is insufficient
- Keep user notes as source of truth

### Risk: Product Feels Like Generic AI Notes

The market already has AI note products.

Mitigation:

- Focus on AI-native knowledge layer
- Build Companion concept
- Emphasize relationships, retrieval, and growth of knowledge

---

## 29. Engineering Decision Records

### EDR-001: Product Category

Decision: Position Microcosm as an AI-native Knowledge Operating System.  
Reason: The product vision is broader than note-taking and should support future knowledge graph, AI companion, documents, and learning workflows.  
Status: Accepted

### EDR-002: Editor Architecture

Decision: Use a block-based editor model.  
Reason: Blocks support AI editing, RAG, collaboration, version history, and structured knowledge extraction better than raw HTML.  
Status: Accepted

### EDR-003: Editor Technology

Decision: Use Tiptap for the editor.  
Reason: Tiptap is open source, headless, extensible, React-friendly, and suitable for custom AI workflows.  
Status: Accepted

### EDR-004: Include Image Blocks in V1

Decision: Include image upload/paste/insert support in V1.  
Reason: Images are part of natural knowledge capture for students, developers, and researchers. AI understanding of images can come later.  
Status: Accepted

### EDR-005: Separate User Content from Knowledge Layer

Decision: Store user notes separately from AI-derived metadata.  
Reason: Embeddings, summaries, and relationships should be regenerated without modifying user content.  
Status: Accepted

### EDR-006: Modular Backend Architecture

Decision: Use feature-based modules instead of root-level controllers/services/routes.  
Reason: Microcosm will grow across auth, notes, AI, RAG, search, uploads, and future collaboration. Modular architecture scales better.  
Status: Accepted

---

## 30. Future Documentation Suite

After this PRD, the target documentation structure is:

```text
docs/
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
```

This `prd.md` file is the first draft and source document. It can later be renamed or split into the full documentation suite.

---

## 31. Final Product Principle

Every major feature should answer this question:

> Does this help users capture, organize, retrieve, understand, or grow their knowledge?

If the answer is no, the feature should not be part of the MVP.

Microcosm should remain disciplined:

- Strong core experience first
- AI woven into the workflow
- User content as source of truth
- Knowledge layer as the intelligence engine
- Future features added only when they strengthen the core product loop

Microcosm is not just where users write notes. It is where their knowledge becomes connected, searchable, and alive.


