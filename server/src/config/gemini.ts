import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./env.js";

export function getGeminiModel() {
  if (!env.geminiApiKey) return null;
  return new GoogleGenerativeAI(env.geminiApiKey).getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });
}
