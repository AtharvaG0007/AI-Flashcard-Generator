import type { NextFunction, Request, Response } from "express";
import { getFirebaseAuth } from "../config/firebase.js";
import { HttpError } from "../utils/http-error.js";

export async function authenticate(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  const auth = getFirebaseAuth();
  if (!auth) {
    if (process.env.NODE_ENV !== "production") {
      request.user = { email: undefined, id: "anonymous" };
      next();
      return;
    }

    throw new HttpError("Firebase auth is not configured on the server.", 500);
  }

  const token = request.header("authorization")?.replace("Bearer ", "");
  if (!token) throw new HttpError("Authentication required", 401);

  try {
    const decodedToken = await auth.verifyIdToken(token);
    request.user = { email: decodedToken.email, id: decodedToken.uid };
    next();
  } catch {
    if (process.env.NODE_ENV !== "production") {
      request.user = { email: undefined, id: "anonymous" };
      next();
      return;
    }

    throw new HttpError("Invalid authentication token", 401);
  }
}
