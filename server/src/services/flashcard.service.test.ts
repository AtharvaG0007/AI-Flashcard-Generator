import assert from "node:assert/strict";
import test from "node:test";
import type { Deck } from "../types/flashcard.js";

test("stores decks locally when Firestore is unavailable outside production", async () => {
  process.env.NODE_ENV = "test";
  delete process.env.FIREBASE_CLIENT_EMAIL;
  delete process.env.FIREBASE_PRIVATE_KEY;
  delete process.env.FIREBASE_PROJECT_ID;
  delete process.env.FIREBASE_STORAGE_BUCKET;

  const { listDecks, saveDeck } = await import("./flashcard.service.js");
  const deck: Deck = {
    cards: [],
    createdAt: "2026-08-02T00:00:00.000Z",
    description: "A local fallback deck",
    id: "deck-local-test",
    title: "Local Test Deck",
    updatedAt: "2026-08-02T00:00:00.000Z",
  };

  await saveDeck("anonymous", deck);

  assert.deepEqual(await listDecks("anonymous"), [deck]);
});
