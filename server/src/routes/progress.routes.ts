import { Router } from "express";
import { getProgress } from "../controllers/progress.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const progressRoutes = Router();

progressRoutes.get("/", asyncHandler(authenticate), asyncHandler(getProgress));
