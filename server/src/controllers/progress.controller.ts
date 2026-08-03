import type { Request, Response } from "express";
import { listDecks } from "../services/flashcard.service.js";

export async function getProgress(request: Request, response: Response) {
  const decks = await listDecks(request.user?.id ?? "anonymous");
  const cards = decks.flatMap((deck) => deck.cards);
  const topics = new Set(cards.map((card) => card.topic).filter(Boolean));

  response.json({
    cards: cards.length,
    decks: decks.length,
    mastery: 0,
    retention: 0,
    reviews: 0,
    studySessions: 0,
    topics: topics.size,
  });
}
