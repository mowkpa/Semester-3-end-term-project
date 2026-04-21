import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⚠️ REPLACE with your own Firebase project config
// Go to: https://console.firebase.google.com → Project Settings → General → Your apps

const firebaseConfig = {
  apiKey: "AIzaSyDjtdMgkf6EM2NQ9WgR8eqVAG8HZFxNHxE",
  authDomain: "ai-study-companion-d64bc.firebaseapp.com",
  projectId: "ai-study-companion-d64bc",
  storageBucket: "ai-study-companion-d64bc.firebasestorage.app",
  messagingSenderId: "790686604961",
  appId: "1:790686604961:web:4184f6261528a44f059ae0",
  measurementId: "G-X4Z65V5GPM"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
