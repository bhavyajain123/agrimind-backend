
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import env from "./environment.js";

const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");

const firebaseApp =
  getApps().length === 0
    ? initializeApp({
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
      })
    : getApps()[0];

export const firebaseAuth = getAuth(firebaseApp);

export default firebaseApp;
