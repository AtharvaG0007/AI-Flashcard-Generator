import { Router } from "express";
import { createDeck, getDecks } from "../controllers/flashcards.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const flashcardsRoutes = Router();

flashcardsRoutes.get("/", asyncHandler(authenticate), asyncHandler(getDecks));
flashcardsRoutes.post("/", asyncHandler(authenticate), asyncHandler(createDeck));
