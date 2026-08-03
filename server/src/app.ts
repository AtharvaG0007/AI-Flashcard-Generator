import cors from "cors";
import express from "express";
import type { RequestHandler } from "express";
import { createRequire } from "node:module";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { apiRoutes } from "./routes/index.js";

const requireModule = createRequire(import.meta.url);
const helmet = requireModule("helmet") as () => RequestHandler;

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
      optionsSuccessStatus: 204,
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }

        if (env.clientOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(null, false);
      },
    }),
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use("/api", apiRoutes);
  app.use(errorMiddleware);

  return app;
}
