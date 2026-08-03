import assert from "node:assert/strict";
import test from "node:test";
import type { GenerateFlashcardsRequest } from "../types/flashcard.js";
import { HttpError } from "../utils/http-error.js";
import { extractSourceText } from "./content-extractor.service.js";

function websiteRequest(content: string): GenerateFlashcardsRequest {
  return {
    cardCount: 4,
    cardTypes: ["qa"],
    content,
    difficulty: "medium",
    sourceType: "website",
  };
}

test("rejects invalid website URLs as a client error", async () => {
  await assert.rejects(
    () => extractSourceText(websiteRequest("not-a-url-but-long-enough")),
    (error) =>
      error instanceof HttpError &&
      error.statusCode === 400 &&
      error.message === "Enter a valid website URL starting with http:// or https://.",
  );
});

test("wraps unreachable website fetches as client errors", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  globalThis.fetch = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;

  await assert.rejects(
    () => extractSourceText(websiteRequest("https://example.invalid/article")),
    (error) =>
      error instanceof HttpError &&
      error.statusCode === 400 &&
      error.message === "Unable to fetch website source. Check that the URL is reachable.",
  );
});
