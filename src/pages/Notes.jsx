import { useState, useMemo, useCallback } from "react";
import { useNotes } from "../hooks/useFirestore";
import { useStudy } from "../context/StudyContext";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Trash2, Edit3, X, Save, Sparkles, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { summarizeNote } from "../services/geminiService";
import ReactMarkdown from "react-markdown";

const COLORS = ["#6c63ff", "#00d4aa", "#f59e0b", "#ec4899", "#3b82f6", "#10b981"];

function NoteModal({ note, onClose, onSave }) {
  const { subjects } = useStudy();
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [subject, setSubject] = useState(note?.subject || "other");
  const [color, setColor] = useState(note?.color || COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState("");

  const handleSave = async () => {
    if (!title.trim()) return toast.error("Please add a title");
    setSaving(true);
    await onSave({ title, content, subject, color });
    setSaving(false);
    onClose();
  };

  const handleSummarize = async () => {
    if (!content.trim()) return toast.error("Add some content first");
    setSummarizing(true);
    try {
      const s = await summarizeNote(content);
      setSummary(s);
      toast.success("Summary generated!");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal" style={{ maxWidth: 680 }}
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="modal-header">
          <h2 className="modal-title">{note ? "Edit Note" : "New Note"}</h2>
          <button className="btn-icon" onClick={onClose} id="note-modal-close"><X size={18} /></button>
        </div>

        <div className="form-group">
          <label className="form-label">Title</label>
          <input id="note-title" className="form-input" placeholder="Note title…" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label">Subject</label>
            <select id="note-subject" className="form-input form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Color</label>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {COLORS.map((c) => (
                <button key={c} onClick={() => setColor(c)} style={{
                  width: 26, height: 26, borderRadius: "50%", background: c, border: `3px solid ${color === c ? "white" : "transparent"}`,
                  boxShadow: color === c ? `0 0 0 2px ${c}` : "none", cursor: "pointer",
                }} />
              ))}
            </div>
          </div>
        </div>

        <div className="form-group">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <label className="form-label" style={{ margin: 0 }}>Content</label>
            <button className="btn btn-ghost btn-sm" onClick={handleSummarize} disabled={summarizing} id="summarize-btn">
              <Sparkles size={13} /> {summarizing ? "Summarizing…" : "AI Summarize"}
            </button>
          </div>
          <textarea
            id="note-content"
            className="form-input form-textarea"
            style={{ minHeight: 180 }}
            placeholder="Write your notes here… (supports markdown)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {summary && (
          <div style={{ background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: "var(--radius-md)", padding: "1rem", marginBottom: "1rem" }}>
            <p style={{ fontSize: "0.75rem", color: "var(--accent)", fontWeight: 600, marginBottom: 8 }}>✨ AI Summary</p>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.7 }}>
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button id="save-note-btn" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={15} /> {saving ? "Saving…" : "Save Note"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function Notes() {
  const { data: notes, loading, add, update, remove } = useNotes();
  const { subjects } = useStudy();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null); // null | "new" | noteObj

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      const matchSubject = filter === "all" || n.subject === filter;
      const matchSearch = n.title?.toLowerCase().includes(search.toLowerCase()) ||
        n.content?.toLowerCase().includes(search.toLowerCase());
      return matchSubject && matchSearch;
    });
  }, [notes, search, filter]);

  const handleSave = useCallback(async (data) => {
    if (modal && modal.id) {
      await update(modal.id, data);
      toast.success("Note updated!");
    } else {
      await add(data);
      toast.success("Note saved!");
    }
  }, [modal, add, update]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await remove(id);
    toast.success("Note deleted");
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <h1>Notes</h1>
        <p>Capture and organize your study notes with AI-powered summaries</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <div className="relative" style={{ flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input id="notes-search" className="form-input" style={{ paddingLeft: 36 }} placeholder="Search notes…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select id="notes-filter" className="form-input form-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
        </select>
        <button id="add-note-btn" className="btn btn-primary" onClick={() => setModal("new")}>
          <Plus size={16} /> New Note
        </button>
      </div>

      {loading ? (
        <div className="page-loader" style={{ minHeight: 200 }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>{search ? "No notes found" : "No notes yet"}</h3>
          <p>{search ? "Try a different search term" : "Create your first note to get started"}</p>
          <button className="btn btn-primary" onClick={() => setModal("new")}><Plus size={15} /> Create Note</button>
        </div>
      ) : (
        <div className="notes-grid">
          <AnimatePresence>
            {filtered.map((note, i) => (
              <motion.div
                key={note.id}
                className="note-card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
                style={{ "--note-color": note.color || COLORS[0] }}
                onClick={() => setModal(note)}
              >
                <div style={{
                  position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
                  background: note.color || COLORS[0], borderRadius: "var(--radius-sm) 0 0 var(--radius-sm)",
                }} />
                <div style={{ paddingLeft: 8 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                    <h3 style={{ flex: 1 }}>{note.title}</h3>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn-icon" style={{ padding: 5 }} onClick={(e) => { e.stopPropagation(); setModal(note); }}>
                        <Edit3 size={12} />
                      </button>
                      <button className="btn-icon" style={{ padding: 5 }} onClick={(e) => handleDelete(note.id, e)}>
                        <Trash2 size={12} style={{ color: "var(--danger)" }} />
                      </button>
                    </div>
                  </div>
                  <p>{note.content}</p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", padding: "2px 8px", borderRadius: 99, background: `${note.color}20`, color: note.color, fontWeight: 600 }}>
                      {subjects.find((s) => s.id === note.subject)?.emoji} {subjects.find((s) => s.id === note.subject)?.label || "Other"}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      {note.updatedAt?.toDate ? format(note.updatedAt.toDate(), "MMM d") : ""}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {modal && (
        <NoteModal
          note={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
