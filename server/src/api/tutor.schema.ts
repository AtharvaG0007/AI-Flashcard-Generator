import { z } from "zod";

export const tutorSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  mode: z.enum(["answer", "summary"]).default("answer"),
});
