import { apiRequest, apiUpload } from "../../api/http";
import type {
  GenerateFlashcardsRequest,
  GenerateFlashcardsResponse,
} from "../../types/flashcard";

export async function generateFlashcards(
  payload: GenerateFlashcardsRequest,
  file?: File | null,
) {
  if (!file) {
    return apiRequest<GenerateFlashcardsResponse>("/generate", {
      body: JSON.stringify(payload),
      method: "POST",
    });
  }

  const formData = new FormData();
  formData.set("sourceType", payload.sourceType);
  formData.set("content", payload.content);
  formData.set("cardCount", String(payload.cardCount));
  formData.set("difficulty", payload.difficulty);
  formData.set("cardTypes", JSON.stringify(payload.cardTypes));
  formData.set("file", file);

  return apiUpload<GenerateFlashcardsResponse>("/generate/upload", formData);
}
