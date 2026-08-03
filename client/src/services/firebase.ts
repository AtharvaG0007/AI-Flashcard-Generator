import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import { env } from "../config/env";

interface FirebaseServices {
  app: FirebaseApp | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
}

let services: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices {
  if (services) return services;

  if (!env.hasFirebaseConfig) {
    services = { app: null, auth: null, storage: null };
    return services;
  }

  const app = initializeApp(env.firebase);
  services = {
    app,
    auth: getAuth(app),
    storage: getStorage(app),
  };

  return services;
}
