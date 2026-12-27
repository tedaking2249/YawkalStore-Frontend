import { initializeApp } from "firebase/app";
import { initializeAuth, browserSessionPersistence } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
const projectId = import.meta.env.VITE_FB_PROJECT_ID;
const app = initializeApp({ apiKey: import.meta.env.VITE_FB_API_KEY, projectId, authDomain: projectId + ".firebaseapp.com" });
export const fbAuth = initializeAuth(app, { persistence: browserSessionPersistence });
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });