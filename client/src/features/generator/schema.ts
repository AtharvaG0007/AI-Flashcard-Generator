import { z } from "zod";

function isHttpUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const generateSchema = z
  .object({
    cardCount: z.number().min(4).max(40),
    cardTypes: z.array(z.enum(["qa", "multiple_choice", "true_false", "fill_blank"])).min(1),
    content: z.string(),
    difficulty: z.enum(["easy", "medium", "hard"]),
    sourceType: z.enum(["text", "pdf", "image", "website", "youtube"]),
  })
  .superRefine((values, context) => {
    const needsText = ["text", "website", "youtube"].includes(values.sourceType);
    if (needsText && values.content.trim().length < 10) {
      context.addIssue({
        code: "custom",
        message: "Add more source content.",
        path: ["content"],
      });
    }

    if (values.sourceType === "website" && values.content.trim().length >= 10 && !isHttpUrl(values.content)) {
      context.addIssue({
        code: "custom",
        message: "Enter a valid URL starting with http:// or https://.",
        path: ["content"],
      });
    }
  });

export type GenerateValues = z.infer<typeof generateSchema>;
