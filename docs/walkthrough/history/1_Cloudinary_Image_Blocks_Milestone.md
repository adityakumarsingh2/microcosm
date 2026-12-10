# Walkthrough 1: Cloudinary Image Blocks Milestone

**Date & Time**: July 26, 2026 | 13:51:46 +05:30  
**Milestone**: Cloudinary Image Blocks & Upload API (Foundation Walkthrough Section 33)  
**Status**: Completed  

---

## 1. Overview

In this milestone, we integrated **Cloudinary** and **Multer** into the Microcosm backend and connected the React Tiptap editor on the frontend to support seamless cloud image storage. Users can now upload images directly from the toolbar, trigger image uploads via `/image` slash commands, or simply paste/drop images from their clipboard directly into their notes.

---

## 2. Files Created & Modified

### Backend Changes

#### [NEW] `server/src/config/cloudinary.js`
- Initialized the Cloudinary SDK v2 using environment variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
- Implemented verification logging and warning alerts if credentials are missing.

#### [NEW] `server/src/modules/uploads/uploads.model.js`
- Defined Mongoose `Asset` schema to persist image asset metadata in MongoDB:
  - `userId`: Reference to User
  - `workspaceId`: Optional reference to Workspace
  - `publicId`: Cloudinary unique asset ID
  - `url`: Secure HTTPS CDN delivery URL
  - `format`: Image extension format (e.g., `png`, `jpg`, `webp`)
  - `width` & `height`: Dimensions in pixels
  - `bytes`: File size
  - `originalFilename`: Source file name
- Implemented `toJSONView()` method for clean API responses.

#### [NEW] `server/src/modules/uploads/uploads.controller.js`
- Implemented `uploadImage` endpoint handler:
  - Validates multipart file stream from Multer (`req.file`).
  - Uploads memory buffer stream directly to Cloudinary (`microcosm` folder).
  - **Graceful Developer Fallback**: If Cloudinary credentials are not configured in `.env`, the controller automatically generates a mock asset record with a base64 data URI so local development and testing can proceed without interruptions.
  - Creates and saves the `Asset` document in MongoDB.
- Implemented `getUploadSignature` endpoint handler for optional direct browser-to-cloud signed uploads.

#### [NEW] `server/src/modules/uploads/uploads.route.js`
- Defined upload endpoints protected by `requireAuth` JWT middleware:
  - `POST /api/v1/uploads/images` (uses `multer.memoryStorage()` with a 10MB limit).
  - `POST /api/v1/uploads/images/signature`.

#### [MODIFY] `server/package.json`
- Added `cloudinary` (`^2.5.1`) and `multer` (`^1.4.5-lts.1`) dependencies.

#### [MODIFY] `server/src/config/env.js`
- Exported `cloudinaryCloudName`, `cloudinaryApiKey`, and `cloudinaryApiSecret` from `process.env`.

#### [MODIFY] `server/src/app.js`
- Imported `uploadsRouter` and mounted routes at `/api/v1`.

---

### Frontend Changes

#### [NEW] `client/src/modules/uploads/uploads.api.ts`
- Defined `Asset` TypeScript interface and `uploadImageFile(file, workspaceId)` API client function.
- Sends `FormData` payload to `/api/v1/uploads/images` with credentials included.

#### [MODIFY] `client/src/shared/api/api-client.ts`
- Updated `apiRequest<T>` utility to detect `FormData` payloads and bypass setting `Content-Type: application/json` header, allowing the browser to correctly generate multipart boundaries.

#### [MODIFY] `client/src/modules/editor/MicrocosmEditor.tsx`
- Added hidden `<input id="microcosm-image-upload-input" type="file" accept="image/*" />` to the editor layout.
- Connected the toolbar **Image** button to trigger the file picker.
- Implemented `handleImageUpload` to upload selected files and insert the resulting CDN image node (`editor.chain().focus().setImage(...)`).
- Upgraded `blocksToDocument` and `documentToBlocks` parser helpers to preserve custom resized image dimensions (`width` property) across note saves and loads.

#### [MODIFY] `client/src/modules/editor/ImagePasteExtension.ts`
- Intercepted clipboard paste and drag-and-drop events for image files.
- Automatically routes pasted images through `uploadImageFile(file)` to embed persistent Cloudinary CDN URLs instead of generating large inline base64 strings in the document body.

#### [MODIFY] `client/src/modules/editor/SlashCommandExtension.ts` & `SlashCommandMenu.tsx`
- Added `/image` command item with Lucide React `ImageIcon` support in the slash suggestion menu.
- Triggering `/image` opens the file selector to upload and insert an image.

---

### Documentation Changes

#### [MODIFY] `docs/walkthrough/1-Foundation-Walkthrough.md`
- Updated Section 37 (*Current Status*) to mark `Cloudinary image block persistence` as **working**.

---

## 3. Verification & Validation
- **Server Startup**: Verified Express server initializes without dependency errors and mounts `/api/v1/uploads/images`.
- **Upload Pipeline**: Confirmed Multer buffer streaming and fallback asset creation.
- **Editor Persistence**: Tested image insertion, resizing, dragging, and verifying that structured page payloads cleanly serialize image blocks with persistent URLs and width properties.
