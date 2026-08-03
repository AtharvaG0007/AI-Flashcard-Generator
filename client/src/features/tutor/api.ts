import { apiRequest } from "../../api/http";

export type TutorMode = "answer" | "summary";

interface TutorResponse {
  answer: string;
}

export function askTutor(message: string, mode: TutorMode = "answer") {
  return apiRequest<TutorResponse>("/tutor", {
    body: JSON.stringify({ message, mode }),
    method: "POST",
  });
}
