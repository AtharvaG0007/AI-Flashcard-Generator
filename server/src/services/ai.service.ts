import { randomUUID } from "node:crypto";
import { getGeminiModel } from "../config/gemini.js";
import type {
  Deck,
  Flashcard,
  GenerateFlashcardsRequest,
  GenerateFlashcardsResponse,
} from "../types/flashcard.js";
import { safeJsonParse } from "../utils/json.js";

interface GeminiDeck {
  cards: Array<Omit<Flashcard, "createdAt" | "deckId" | "id">>;
  description: string;
  summary: string;
  title: string;
  topics: string[];
}

const MIN_CARD_COUNT = 4;
const MAX_CARD_COUNT = 40;

function makeId(prefix: string) {
  return `${prefix}-${randomUUID()}`;
}

function clampCardCount(value: number) {
  return Math.min(MAX_CARD_COUNT, Math.max(MIN_CARD_COUNT, value));
}

function inferRequestedCardCount(sourceText: string) {
  const match = sourceText.match(/\b(\d{1,2})\s+flashcards?\b/i);
  if (!match) return null;

  const requestedCount = Number(match[1]);
  if (!Number.isInteger(requestedCount)) return null;

  return clampCardCount(requestedCount);
}

function applySourceOverrides(
  request: GenerateFlashcardsRequest,
  sourceText: string,
): GenerateFlashcardsRequest {
  const inferredCardCount = inferRequestedCardCount(sourceText);
  return inferredCardCount ? { ...request, cardCount: inferredCardCount } : request;
}

function normalizeDeck(data: GeminiDeck, request: GenerateFlashcardsRequest) {
  const now = new Date().toISOString();
  const deckId = makeId("deck");
  const cards = data.cards.slice(0, request.cardCount).map((card) => ({
    ...card,
    createdAt: now,
    deckId,
    id: makeId("card"),
  }));

  return {
    deck: {
      cards,
      createdAt: now,
      description: data.description,
      id: deckId,
      title: data.title,
      updatedAt: now,
    },
    summary: data.summary,
    topics: data.topics,
  };
}

function preferredFallbackType(request: GenerateFlashcardsRequest) {
  return request.cardTypes.includes("qa") ? "qa" : (request.cardTypes[0] ?? "qa");
}

function sourcePoints(sourceText: string) {
  const points = sourceText
    .replace(/\r/g, "")
    .split(/\n+|(?<=[.!?])\s+/)
    .map((item) => item.replace(/^\s*(?:[-*#]|\d+[.)])\s*/, "").trim())
    .filter((item) => item.length >= 12);

  return points.length ? points : [sourceText.trim()];
}

function fallbackDeck(
  request: GenerateFlashcardsRequest,
  sourceText: string,
  summary = "AI generation is unavailable, so these cards were created directly from your source.",
): GenerateFlashcardsResponse {
  const points = sourcePoints(sourceText);
  const cards = Array.from({ length: request.cardCount }, (_, index) => {
    const point = points[index % points.length];

    return {
      answer: point,
      choices:
        request.cardTypes.includes("multiple_choice")
          ? [point, "Review the source", "Choose a different topic", "Not stated in the source"]
          : undefined,
      difficulty: request.difficulty,
      explanation: "Review this statement from the source, then try recalling it without looking.",
      mnemonic: "Read, recall, review.",
      question: `What is the key takeaway from this source point: ${point.slice(0, 92)}?`,
      tags: ["source"],
      topic: "Imported source",
      type: preferredFallbackType(request),
    };
  });

  return normalizeDeck(
    {
      cards,
      description: "Flashcards created from your submitted source.",
      summary,
      title: "Generated Study Deck",
      topics: ["Imported source"],
    },
    request,
  );
}

function createPrompt(request: GenerateFlashcardsRequest, sourceText: string) {
  return `
Return only valid JSON with keys: title, description, summary, topics, cards.
Create ${request.cardCount} flashcards.
Difficulty: ${request.difficulty}.
Allowed card types: ${request.cardTypes.join(", ")}.
Each card needs question, answer, type, difficulty, tags, topic, explanation, mnemonic, and choices when type is multiple_choice.
If the source is an instruction asking for flashcards, follow that instruction. Do not create cards about the instruction text itself.
Source:
${sourceText.slice(0, 24000)}
`;
}

export async function generateDeck(
  request: GenerateFlashcardsRequest,
  sourceText: string,
) {
  const generationRequest = applySourceOverrides(request, sourceText);
  const model = getGeminiModel();
  if (!model) {
    return fallbackDeck(
      generationRequest,
      sourceText,
      "Configure GEMINI_API_KEY for production AI generation. These cards were created directly from your source.",
    );
  }

  try {
    const result = await model.generateContent(createPrompt(generationRequest, sourceText));
    const text = result.response.text().replace(/```json|```/g, "").trim();
    const parsed = safeJsonParse<GeminiDeck | null>(text, null);
    if (!parsed) {
      return fallbackDeck(
        generationRequest,
        sourceText,
        "AI returned an unreadable response, so cards were created directly from your source.",
      );
    }
    return normalizeDeck(parsed, generationRequest);
  } catch {
    return fallbackDeck(
      generationRequest,
      sourceText,
      "AI generation failed. Check GEMINI_API_KEY and network access; cards were created directly from your source.",
    );
  }
}
