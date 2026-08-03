import { Router } from "express";
import { tutorSchema } from "../api/tutor.schema.js";
import { askTutor } from "../controllers/tutor.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";
import { validateBody } from "../middleware/validation.middleware.js";

export const tutorRoutes = Router();

tutorRoutes.post(
  "/",
  asyncHandler(authenticate),
  validateBody(tutorSchema),
  asyncHandler(askTutor),
);
