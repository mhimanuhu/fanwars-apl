// Firebase configuration for FanWar
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO Phase 2: import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD7sJlwJzNoN-L7zN5Q2qkZRtSGpcP9EgI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "agentic-premier-league-manu.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "agentic-premier-league-manu",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "agentic-premier-league-manu.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "832466787792",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:832466787792:web:2b8f643c9bfa74be4a2dd5",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-V9VGMRZT9S",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
// TODO Phase 2: export const analytics = getAnalytics(app);

export default app;
