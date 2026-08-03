import type { GenerateFlashcardsRequest } from "../types/flashcard.js";
import { HttpError } from "../utils/http-error.js";

const MIN_EXTRACTED_TEXT_LENGTH = 10;
const WEBSITE_FETCH_TIMEOUT_MS = 10_000;

function htmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeExtractedText(value: string) {
  return value
    .replace(/\r/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function assertReadableText(text: string, source: "PDF" | "image" | "website") {
  if (text.length >= MIN_EXTRACTED_TEXT_LENGTH) return text;
  throw new HttpError(`${source} source did not include enough readable text.`, 400);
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
    response = await fetch(url, { signal: AbortSignal.timeout(WEBSITE_FETCH_TIMEOUT_MS) });
  } catch {
    throw new HttpError("Unable to fetch website source. Check that the URL is reachable.", 400);
  }

  if (!response.ok) throw new HttpError("Unable to fetch website source", 400);
  return assertReadableText(htmlToText(await response.text()), "website");
}

async function extractPdf(file: Express.Multer.File) {
  if (file.mimetype !== "application/pdf" && !file.originalname.toLowerCase().endsWith(".pdf")) {
    throw new HttpError("Upload a valid PDF file.", 400);
  }

  const { default: PDFParser } = await import("pdf2json");

  return new Promise<string>((resolve, reject) => {
    const parser = new PDFParser(null, true);
    let settled = false;

    const rejectOnce = (error: unknown) => {
      if (settled) return;
      settled = true;
      reject(error instanceof HttpError ? error : new HttpError("Unable to read text from that PDF.", 400));
    };

    const resolveOnce = () => {
      if (settled) return;
      settled = true;
      try {
        resolve(assertReadableText(normalizeExtractedText(parser.getRawTextContent()), "PDF"));
      } catch (error) {
        reject(error);
      }
    };

    parser.on("pdfParser_dataError", (errorData) => rejectOnce(errorData.parserError));
    parser.on("pdfParser_dataReady", resolveOnce);

    try {
      parser.parseBuffer(file.buffer, 0);
    } catch (error) {
      rejectOnce(error);
    }
  });
}

async function extractImage(file: Express.Multer.File) {
  if (!file.mimetype.startsWith("image/")) {
    throw new HttpError("Upload a valid image file.", 400);
  }

  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");

  try {
    const result = await worker.recognize(file.buffer);
    return assertReadableText(normalizeExtractedText(result.data.text), "image");
  } finally {
    await worker.terminate();
  }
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
