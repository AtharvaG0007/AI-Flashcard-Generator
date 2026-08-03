import { Router } from "express";
import { generateSchema } from "../api/generate.schema.js";
import { generateFlashcards } from "../controllers/generate.controller.js";
import { asyncHandler } from "../utils/async-handler.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import { validateBody } from "../middleware/validation.middleware.js";

export const generateRoutes = Router();

generateRoutes.post(
  "/",
  asyncHandler(authenticate),
  validateBody(generateSchema),
  asyncHandler(generateFlashcards),
);

generateRoutes.post(
  "/upload",
  asyncHandler(authenticate),
  upload.single("file"),
  validateBody(generateSchema),
  asyncHandler(generateFlashcards),
);
