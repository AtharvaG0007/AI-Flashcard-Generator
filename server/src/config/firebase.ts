import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { env } from "./env.js";

let app: App | null = null;
let adminInitializationFailed = false;

export function getFirebaseApp() {
  if (app) return app;
  if (adminInitializationFailed) return null;

  if (getApps().length) {
    app = getApps()[0] ?? null;
    return app;
  }

  const { clientEmail, privateKey, projectId, storageBucket } = env.firebase;
  if (!clientEmail || !privateKey || !projectId) return null;

  try {
    app = initializeApp({
      credential: cert({ clientEmail, privateKey, projectId }),
      storageBucket,
    });
    return app;
  } catch (error) {
    if (env.isProduction) throw error;

    adminInitializationFailed = true;
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Firebase Admin SDK disabled for local development: ${message}`);
    return null;
  }
}

export function getFirebaseAuth(): Auth | null {
  const firebaseApp = getFirebaseApp();
  return firebaseApp ? getAuth(firebaseApp) : null;
}

export function getFirebaseDb(): Firestore | null {
  const firebaseApp = getFirebaseApp();
  return firebaseApp ? getFirestore(firebaseApp) : null;
}
