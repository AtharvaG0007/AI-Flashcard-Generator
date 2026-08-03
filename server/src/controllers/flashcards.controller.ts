import type { Request, Response } from "express";
import { listDecks, saveDeck } from "../services/flashcard.service.js";

export async function getDecks(request: Request, response: Response) {
  const decks = await listDecks(request.user?.id ?? "anonymous");
  response.json({ decks });
}

export async function createDeck(request: Request, response: Response) {
  const deck = await saveDeck(request.user?.id ?? "anonymous", request.body);
  response.status(201).json({ deck });
}
