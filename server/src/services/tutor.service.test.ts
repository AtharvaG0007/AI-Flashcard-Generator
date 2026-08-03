import assert from "node:assert/strict";
import test from "node:test";
import type { Deck } from "../types/flashcard.js";

const deck: Deck = {
  cards: [
    {
      answer: "Photosynthesis turns light energy into chemical energy stored in glucose.",
      createdAt: "2026-08-03T00:00:00.000Z",
      deckId: "biology-deck",
      difficulty: "easy",
      id: "photosynthesis-card",
      question: "What does photosynthesis produce?",
      tags: ["biology", "plants"],
      topic: "Photosynthesis",
      type: "qa",
    },
  ],
  createdAt: "2026-08-03T00:00:00.000Z",
  description: "Biology notes",
  id: "biology-deck",
  title: "Biology",
  updatedAt: "2026-08-03T00:00:00.000Z",
};

test("local tutor answers and summarizes only saved cards", async () => {
  process.env.NODE_ENV = "test";
  process.env.GEMINI_API_KEY = "";

  const { answerTutorRequest } = await import("./tutor.service.js");
  const answer = await answerTutorRequest({ message: "What does photosynthesis produce?", mode: "answer" }, [deck]);
  const summary = await answerTutorRequest({ message: "Summarize my cards", mode: "summary" }, [deck]);

  assert.match(answer, /light energy/i);
  assert.match(summary, /1 saved card/i);
  assert.match(summary, /Photosynthesis/i);
});
