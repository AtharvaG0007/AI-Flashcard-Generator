import { useQuery } from "@tanstack/react-query";
import type { Deck, Flashcard } from "../../types/flashcard";
import { listDecks } from "./api";

export const decksQueryKey = ["decks"] as const;

export function useDecks() {
  return useQuery({
    queryFn: listDecks,
    queryKey: decksQueryKey,
    select: (data) => data.decks,
  });
}

export function getDeckCards(decks: Deck[]): Flashcard[] {
  return decks.flatMap((deck) => deck.cards);
}
