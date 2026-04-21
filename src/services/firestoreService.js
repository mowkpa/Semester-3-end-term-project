import {
  collection, addDoc, getDocs, updateDoc, deleteDoc, doc,
  query, where, orderBy, serverTimestamp, limit,
} from "firebase/firestore";
import { db } from "../firebase";

// ─── NOTES ───────────────────────────────────────────────────────────────────
export const addNote = (uid, data) =>
  addDoc(collection(db, "notes"), { uid, ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });

export const getNotes = async (uid) => {
  const q = query(collection(db, "notes"), where("uid", "==", uid), orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateNote = (id, data) =>
  updateDoc(doc(db, "notes", id), { ...data, updatedAt: serverTimestamp() });

export const deleteNote = (id) => deleteDoc(doc(db, "notes", id));

// ─── FLASHCARDS ───────────────────────────────────────────────────────────────
export const addFlashcard = (uid, data) =>
  addDoc(collection(db, "flashcards"), { uid, ...data, createdAt: serverTimestamp(), timesReviewed: 0, lastReviewed: null });

export const getFlashcards = async (uid) => {
  const q = query(collection(db, "flashcards"), where("uid", "==", uid), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateFlashcard = (id, data) => updateDoc(doc(db, "flashcards", id), data);
export const deleteFlashcard = (id) => deleteDoc(doc(db, "flashcards", id));

// ─── STUDY SESSIONS ───────────────────────────────────────────────────────────
export const addSession = (uid, data) =>
  addDoc(collection(db, "sessions"), { uid, ...data, createdAt: serverTimestamp() });

export const getSessions = async (uid) => {
  const q = query(collection(db, "sessions"), where("uid", "==", uid), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getRecentSessions = async (uid, count = 7) => {
  const q = query(collection(db, "sessions"), where("uid", "==", uid), orderBy("createdAt", "desc"), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateSession = (id, data) => updateDoc(doc(db, "sessions", id), data);
export const deleteSession = (id) => deleteDoc(doc(db, "sessions", id));

// ─── QUIZ RESULTS ─────────────────────────────────────────────────────────────
export const addQuizResult = (uid, data) =>
  addDoc(collection(db, "quizResults"), { uid, ...data, createdAt: serverTimestamp() });

export const getQuizResults = async (uid) => {
  const q = query(collection(db, "quizResults"), where("uid", "==", uid), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

// ─── USER STATS ───────────────────────────────────────────────────────────────
export const updateUserStats = (uid, data) =>
  updateDoc(doc(db, "users", uid), data);
