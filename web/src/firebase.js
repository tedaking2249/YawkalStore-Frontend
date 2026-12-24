import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
const projectId = import.meta.env.VITE_FB_PROJECT_ID;
const app = initializeApp({ apiKey: import.meta.env.VITE_FB_API_KEY, projectId, authDomain: projectId + ".firebaseapp.com" });
export const fbAuth = getAuth(app);
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });