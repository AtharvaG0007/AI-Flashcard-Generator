import { z } from "zod";

export const generateSchema = z
  .object({
    cardCount: z.coerce.number().min(4).max(40),
    cardTypes: z.preprocess(
      (value) => {
        if (typeof value !== "string") return value;
        try {
          return JSON.parse(value) as unknown;
        } catch {
          return [value];
        }
      },
      z.array(z.enum(["qa", "multiple_choice", "true_false", "fill_blank"])).min(1),
    ),
    content: z.string().default(""),
    difficulty: z.enum(["easy", "medium", "hard"]),
    sourceType: z.enum(["text", "pdf", "image", "website", "youtube"]),
  })
  .superRefine((values, context) => {
    const requiresText = ["text", "website", "youtube"].includes(values.sourceType);
    if (requiresText && values.content.trim().length < 10) {
      context.addIssue({
        code: "custom",
        message: "Source content is too short",
        path: ["content"],
      });
    }
  });
