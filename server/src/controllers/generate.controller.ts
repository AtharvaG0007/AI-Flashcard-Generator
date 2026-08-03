import type { Request, Response } from "express";
import type { GenerateFlashcardsRequest } from "../types/flashcard.js";
import { extractSourceText } from "../services/content-extractor.service.js";
import { generateDeck } from "../services/ai.service.js";
import { saveDeck } from "../services/flashcard.service.js";
import { safeJsonParse } from "../utils/json.js";

function readRequestBody(request: Request): GenerateFlashcardsRequest {
  return {
    ...request.body,
    cardTypes: Array.isArray(request.body.cardTypes)
      ? request.body.cardTypes
      : safeJsonParse<GenerateFlashcardsRequest["cardTypes"]>(request.body.cardTypes, ["qa"]),
  };
}

export async function generateFlashcards(request: Request, response: Response) {
  const payload = readRequestBody(request);
  const sourceText = await extractSourceText(payload, request.file);
  const result = await generateDeck(payload, sourceText);
  await saveDeck(request.user?.id ?? "anonymous", result.deck);
  response.status(201).json(result);
}
