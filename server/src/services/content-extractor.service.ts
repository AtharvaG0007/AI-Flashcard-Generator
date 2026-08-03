import * as pdfParseModule from "pdf-parse";
import { createWorker } from "tesseract.js";
import type { GenerateFlashcardsRequest } from "../types/flashcard.js";
import { HttpError } from "../utils/http-error.js";

function htmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseWebsiteUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new HttpError("Enter a valid website URL starting with http:// or https://.", 400);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new HttpError("Enter a valid website URL starting with http:// or https://.", 400);
  }

  return url;
}

async function extractWebsite(value: string) {
  const url = parseWebsiteUrl(value);
  let response: Response;

  try {
    response = await fetch(url);
  } catch {
    throw new HttpError("Unable to fetch website source. Check that the URL is reachable.", 400);
  }

  if (!response.ok) throw new HttpError("Unable to fetch website source", 400);
  const text = htmlToText(await response.text());
  if (text.length < 10) {
    throw new HttpError("Website source did not include enough readable text.", 400);
  }

  return text;
}

async function extractPdf(file: Express.Multer.File) {
  const pdfParse = pdfParseModule as unknown as {
    (buffer: Buffer): Promise<{ text: string }>;
  };
  const parsed = await pdfParse(file.buffer);
  return parsed.text;
}

async function extractImage(file: Express.Multer.File) {
  const worker = await createWorker("eng");
  const result = await worker.recognize(file.buffer);
  await worker.terminate();
  return result.data.text;
}

export async function extractSourceText(
  payload: GenerateFlashcardsRequest,
  file?: Express.Multer.File,
) {
  if (payload.sourceType === "website") return extractWebsite(payload.content);
  if (payload.sourceType === "pdf") {
    if (!file) throw new HttpError("PDF file is required", 400);
    return extractPdf(file);
  }
  if (payload.sourceType === "image") {
    if (!file) throw new HttpError("Image file is required", 400);
    return extractImage(file);
  }
  return payload.content;
}
