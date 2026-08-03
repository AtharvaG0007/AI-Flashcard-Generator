import "dotenv/config";
import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional(),
);

const defaultClientOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://ai-flashcard-generator-weld.vercel.app",
].join(",");

const envSchema = z.object({
  CLIENT_ORIGIN: z.string().default(defaultClientOrigins),
  FIREBASE_CLIENT_EMAIL: optionalString,
  FIREBASE_PRIVATE_KEY: optionalString,
  FIREBASE_PROJECT_ID: optionalString,
  FIREBASE_STORAGE_BUCKET: optionalString,
  GEMINI_API_KEY: optionalString,
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
});

const parsed = envSchema.parse(process.env);

const clientOrigins = parsed.CLIENT_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean);

export const env = {
  clientOrigin: parsed.CLIENT_ORIGIN,
  clientOrigins,
  firebase: {
    clientEmail: parsed.FIREBASE_CLIENT_EMAIL,
    privateKey: parsed.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    projectId: parsed.FIREBASE_PROJECT_ID,
    storageBucket: parsed.FIREBASE_STORAGE_BUCKET,
  },
  geminiApiKey: parsed.GEMINI_API_KEY,
  isProduction: parsed.NODE_ENV === "production",
  port: parsed.PORT,
};
