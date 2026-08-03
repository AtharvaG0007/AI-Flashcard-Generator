import assert from "node:assert/strict";
import test from "node:test";
import type { GenerateFlashcardsRequest } from "../types/flashcard.js";

const SOURCE_TEXT = `Photosynthesis uses sunlight, water, and carbon dioxide to produce glucose and oxygen.
Chlorophyll captures light energy inside plant cells.
Plants release oxygen as a byproduct of photosynthesis.
Cellular respiration releases energy from glucose.`;

test("local fallback creates cards directly from the supplied source", async () => {
  process.env.NODE_ENV = "test";
  process.env.GEMINI_API_KEY = "";

  const { generateDeck } = await import("./ai.service.js");
  const request: GenerateFlashcardsRequest = {
    cardCount: 4,
    cardTypes: ["qa", "multiple_choice", "true_false", "fill_blank"],
    content: SOURCE_TEXT,
    difficulty: "medium",
    sourceType: "text",
  };

  const result = await generateDeck(request, SOURCE_TEXT);

  assert.equal(result.deck.title, "Generated Study Deck");
  assert.equal(result.deck.cards.length, 4);
  assert.ok(result.deck.cards.every((card) => card.answer.length > 0));
  assert.ok(result.deck.cards.some((card) => card.answer.includes("Photosynthesis")));
  assert.ok(result.deck.cards.some((card) => card.answer.includes("Cellular respiration")));
  assert.ok(result.deck.cards.every((card) => card.type === "qa"));
});
