import express from "express";
import multer from "multer";
import { requireAuth } from "../auth/auth.middleware.js";
import { AppError } from "../../shared/errors/app-error.js";
import { uploadImage, getUploadSignature } from "./uploads.controller.js";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("Only PNG, JPEG, WebP, and GIF images are supported", 400, "INVALID_FILE_TYPE"));
    }
  },
});

export const uploadsRouter = express.Router();

uploadsRouter.post("/uploads/images", requireAuth, upload.single("image"), uploadImage);
uploadsRouter.post("/uploads/images/signature", requireAuth, getUploadSignature);
