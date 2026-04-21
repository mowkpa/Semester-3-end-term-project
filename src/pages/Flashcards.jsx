import { useState, useMemo } from "react";
import { useFlashcards, useNotes } from "../hooks/useFirestore";
import { useStudy } from "../context/StudyContext";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, ChevronLeft, ChevronRight, Shuffle, Sparkles, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { generateFlashcardsFromText } from "../services/geminiService";

function StudyMode({ cards, onExit }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState([]);
  const [shuffled] = useState(() => [...cards].sort(() => Math.random() - 0.5));

  const current = shuffled[index];
  const progress = ((index) / shuffled.length) * 100;

  const next = () => { setFlipped(false); setTimeout(() => setIndex((i) => Math.min(i + 1, shuffled.length - 1)), 200); };
  const prev = () => { setFlipped(false); setTimeout(() => setIndex((i) => Math.max(i - 1, 0)), 200); };
  const markDone = () => { setDone((d) => [...d, current.id]); next(); };

  if (!current) return null;

  const isLastCard = index === shuffled.length - 1;

  return (
    <div style={{ position: "fixed", inset: 0, background: "var(--color-bg)", zIndex: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <button className="btn btn-ghost btn-sm" style={{ position: "absolute", top: 20, left: 20 }} onClick={onExit}>
        <X size={16} /> Exit
      </button>

      <div style={{ width: "100%", maxWidth: 640 }}>
        {/* Progress */}
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 8 }}>
            Card {index + 1} of {shuffled.length}
          </p>
          <div className="quiz-progress-bar">
            <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Card */}
        <div className="flashcard-study-card" onClick={() => setFlipped((f) => !f)}>
          <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
            <div className="flashcard-front">
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "1rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>Question</p>
              <p style={{ fontSize: "1.2rem", fontWeight: 600, lineHeight: 1.5 }}>{current.front}</p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "1.5rem" }}>Click to reveal answer</p>
            </div>
            <div className="flashcard-back">
              <p style={{ fontSize: "0.75rem", color: "var(--accent)", marginBottom: "1rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>Answer</p>
              <p style={{ fontSize: "1.1rem", lineHeight: 1.6 }}>{current.back}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: "2rem" }}>
          <button className="btn btn-ghost" onClick={prev} disabled={index === 0} id="card-prev-btn">
            <ChevronLeft size={16} /> Prev
          </button>
          {flipped && (
            <>
              <button className="btn btn-danger btn-sm" onClick={next} id="card-again-btn">Again</button>
              <button className="btn btn-primary btn-sm" onClick={markDone} id="card-got-it-btn" style={{ background: "var(--accent)" }}>Got it ✓</button>
            </>
          )}
          <button className="btn btn-ghost" onClick={next} disabled={isLastCard} id="card-next-btn">
            Next <ChevronRight size={16} />
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: "1rem", fontSize: "0.8rem", color: "var(--text-muted)" }}>
          ✓ Mastered: {done.length} / {shuffled.length}
        </p>
      </div>
    </div>
  );
}

function CardModal({ card, onClose, onSave }) {
  const { subjects } = useStudy();
  const [front, setFront] = useState(card?.front || "");
  const [back, setBack] = useState(card?.back || "");
  const [subject, setSubject] = useState(card?.subject || "other");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!front.trim() || !back.trim()) return toast.error("Both sides required");
    setSaving(true);
    await onSave({ front, back, subject });
    setSaving(false);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="modal-header">
          <h2 className="modal-title">{card ? "Edit Card" : "New Flashcard"}</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="form-group">
          <label className="form-label">Subject</label>
          <select id="card-subject" className="form-input form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Front (Question / Term)</label>
          <textarea id="card-front" className="form-input form-textarea" style={{ minHeight: 80 }} placeholder="What is the question?" value={front} onChange={(e) => setFront(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Back (Answer / Definition)</label>
          <textarea id="card-back" className="form-input form-textarea" style={{ minHeight: 80 }} placeholder="What is the answer?" value={back} onChange={(e) => setBack(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button id="save-card-btn" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save Card"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function AIGenerateModal({ notes, onClose, onGenerated }) {
  const [selectedNote, setSelectedNote] = useState("");
  const [count, setCount] = useState(8);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!selectedNote) return toast.error("Select a note first");
    const note = notes.find((n) => n.id === selectedNote);
    setGenerating(true);
    try {
      const cards = await generateFlashcardsFromText(note.content, count);
      onGenerated(cards, note.subject);
      toast.success(`Generated ${cards.length} flashcards!`);
      onClose();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="modal-header">
          <h2 className="modal-title">✨ AI Generate Flashcards</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
          Select a note and let AI create flashcards automatically.
        </p>
        <div className="form-group">
          <label className="form-label">Select Note</label>
          <select id="ai-note-select" className="form-input form-select" value={selectedNote} onChange={(e) => setSelectedNote(e.target.value)}>
            <option value="">Choose a note…</option>
            {notes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Number of cards: {count}</label>
          <input type="range" min={3} max={15} value={count} onChange={(e) => setCount(+e.target.value)}
            style={{ width: "100%", accentColor: "var(--primary)" }} />
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button id="ai-generate-cards-btn" className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
            <Sparkles size={14} /> {generating ? "Generating…" : "Generate Flashcards"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function Flashcards() {
  const { data: flashcards, loading, add, update, remove } = useFlashcards();
  const { data: notes } = useNotes();
  const { subjects } = useStudy();
  const [modal, setModal] = useState(null);
  const [aiModal, setAiModal] = useState(false);
  const [studyMode, setStudyMode] = useState(false);
  const [filterSubject, setFilterSubject] = useState("all");

  const filtered = useMemo(() =>
    filterSubject === "all" ? flashcards : flashcards.filter((c) => c.subject === filterSubject),
    [flashcards, filterSubject]
  );

  const handleSave = async (data) => {
    if (modal && modal.id) { await update(modal.id, data); toast.success("Card updated!"); }
    else { await add(data); toast.success("Card added!"); }
  };

  const handleAIGenerated = async (cards, subject) => {
    for (const c of cards) await add({ ...c, subject: subject || "other" });
  };

  return (
    <div className="page-container animate-fadeIn">
      {studyMode && filtered.length > 0 && (
        <StudyMode cards={filtered} onExit={() => setStudyMode(false)} />
      )}

      <div className="page-header">
        <h1>Flashcards</h1>
        <p>Create and review flashcards with spaced repetition</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 10, marginBottom: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
        <select id="cards-filter" className="form-input form-select" style={{ width: "auto" }} value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
          <option value="all">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
        </select>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          {filtered.length > 0 && (
            <button id="study-mode-btn" className="btn btn-secondary" onClick={() => setStudyMode(true)}>
              <Shuffle size={15} /> Study Mode
            </button>
          )}
          <button id="ai-flashcard-btn" className="btn btn-secondary" onClick={() => setAiModal(true)}>
            <Sparkles size={15} /> AI Generate
          </button>
          <button id="add-card-btn" className="btn btn-primary" onClick={() => setModal("new")}>
            <Plus size={15} /> Add Card
          </button>
        </div>
      </div>

      {loading ? (
        <div className="page-loader" style={{ minHeight: 200 }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🧠</div>
          <h3>No flashcards yet</h3>
          <p>Create cards manually or let AI generate them from your notes</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" onClick={() => setModal("new")}><Plus size={14} /> Add Card</button>
            <button className="btn btn-secondary" onClick={() => setAiModal(true)}><Sparkles size={14} /> AI Generate</button>
          </div>
        </div>
      ) : (
        <div className="flashcard-grid">
          <AnimatePresence>
            {filtered.map((card, i) => (
              <motion.div
                key={card.id}
                className="flashcard-item"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setModal(card)}
              >
                <div style={{ marginBottom: "0.75rem" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {subjects.find((s) => s.id === card.subject)?.emoji} FRONT
                  </span>
                  <p style={{ fontWeight: 600, marginTop: 4, fontSize: "0.95rem" }}>{card.front}</p>
                </div>
                <div style={{ height: 1, background: "var(--color-border)", marginBottom: "0.75rem" }} />
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em" }}>BACK</span>
                  <p style={{ color: "var(--text-secondary)", marginTop: 4, fontSize: "0.875rem" }}>{card.back}</p>
                </div>
                <button
                  className="btn-icon"
                  style={{ position: "absolute", top: 10, right: 10, padding: 6, zIndex: 10 }}
                  onClick={(e) => { e.stopPropagation(); remove(card.id).then(() => toast.success("Deleted")); }}
                >
                  <Trash2 size={12} style={{ color: "var(--danger)" }} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {modal && (
        <CardModal card={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {aiModal && (
        <AIGenerateModal notes={notes} onClose={() => setAiModal(false)} onGenerated={handleAIGenerated} />
      )}
    </div>
  );
}
