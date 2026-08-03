import { Router } from "express";
import { flashcardsRoutes } from "./flashcards.routes.js";
import { generateRoutes } from "./generate.routes.js";
import { progressRoutes } from "./progress.routes.js";
import { tutorRoutes } from "./tutor.routes.js";

export const apiRoutes = Router();

apiRoutes.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

apiRoutes.use("/generate", generateRoutes);
apiRoutes.use("/flashcards", flashcardsRoutes);
apiRoutes.use("/progress", progressRoutes);
apiRoutes.use("/tutor", tutorRoutes);
