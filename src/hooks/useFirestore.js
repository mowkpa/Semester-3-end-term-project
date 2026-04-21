import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import * as db from "../services/firestoreService";

// Generic hook factory
function useCollection(fetchFn) {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const result = await fetchFn(user.uid);
      setData(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, setData, loading, error, refetch: fetch };
}

// ─── Notes ───────────────────────────────────────────────────────────────────
export const useNotes = () => {
  const { user } = useAuth();
  const col = useCollection(db.getNotes);

  const add = async (data) => {
    const ref = await db.addNote(user.uid, data);
    await col.refetch();
    return ref;
  };
  const update = async (id, data) => { await db.updateNote(id, data); await col.refetch(); };
  const remove = async (id) => { await db.deleteNote(id); await col.refetch(); };

  return { ...col, add, update, remove };
};

// ─── Flashcards ───────────────────────────────────────────────────────────────
export const useFlashcards = () => {
  const { user } = useAuth();
  const col = useCollection(db.getFlashcards);

  const add = async (data) => { await db.addFlashcard(user.uid, data); await col.refetch(); };
  const update = async (id, data) => { await db.updateFlashcard(id, data); await col.refetch(); };
  const remove = async (id) => { await db.deleteFlashcard(id); await col.refetch(); };

  return { ...col, add, update, remove };
};

// ─── Sessions ─────────────────────────────────────────────────────────────────
export const useSessions = () => {
  const { user } = useAuth();
  const col = useCollection(db.getSessions);

  const add = async (data) => { await db.addSession(user.uid, data); await col.refetch(); };
  const update = async (id, data) => { await db.updateSession(id, data); await col.refetch(); };
  const remove = async (id) => { await db.deleteSession(id); await col.refetch(); };

  return { ...col, add, update, remove };
};

// ─── Quiz Results ─────────────────────────────────────────────────────────────
export const useQuizResults = () => {
  const { user } = useAuth();
  const col = useCollection(db.getQuizResults);

  const add = async (data) => { await db.addQuizResult(user.uid, data); await col.refetch(); };

  return { ...col, add };
};
