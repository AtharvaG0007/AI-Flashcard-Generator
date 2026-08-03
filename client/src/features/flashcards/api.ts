import { apiRequest } from "../../api/http";
import type { Deck } from "../../types/flashcard";

interface DecksResponse {
  decks: Deck[];
}

interface DeckResponse {
  deck: Deck;
}

export function listDecks() {
  return apiRequest<DecksResponse>("/flashcards");
}

export function saveDeck(deck: Deck) {
  return apiRequest<DeckResponse>("/flashcards", {
    body: JSON.stringify(deck),
    method: "POST",
  });
}
