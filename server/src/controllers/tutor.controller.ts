import type { Request, Response } from "express";
import { listDecks } from "../services/flashcard.service.js";
import { answerTutorRequest } from "../services/tutor.service.js";

export async function askTutor(request: Request, response: Response) {
  const decks = await listDecks(request.user?.id ?? "anonymous");
  const answer = await answerTutorRequest(request.body, decks);
  response.json({ answer });
}
