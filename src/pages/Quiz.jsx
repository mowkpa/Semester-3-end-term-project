import { useState } from "react";
import { useNotes } from "../hooks/useFirestore";
import { useQuizResults } from "../hooks/useFirestore";
import { useStudy } from "../context/StudyContext";
import { generateQuizFromText } from "../services/geminiService";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, RotateCcw, Trophy, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

function QuizSetup({ notes, subjects, onStart }) {
  const [selectedNote, setSelectedNote] = useState("");
  const [subject, setSubject] = useState("other");
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!selectedNote) return toast.error("Select a note to generate quiz from");
    const note = notes.find((n) => n.id === selectedNote);
    if (!note?.content?.trim()) return toast.error("Selected note has no content");
    setGenerating(true);
    try {
      const questions = await generateQuizFromText(note.content, subject, count);
      onStart(questions, note.title);
      toast.success(`Quiz ready! ${questions.length} questions generated.`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="card card-glow" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: 8 }}>⚡</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}>AI Quiz Generator</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginTop: 6 }}>
            Generate a quiz from your notes using Gemini AI
          </p>
        </div>

        <div className="form-group">
          <label className="form-label">Select Note</label>
          <select id="quiz-note-select" className="form-input form-select" value={selectedNote} onChange={(e) => setSelectedNote(e.target.value)}>
            <option value="">Choose a note…</option>
            {notes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
          </select>
          {notes.length === 0 && (
            <p className="form-error">No notes found. Create notes first!</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Subject</label>
          <select id="quiz-subject-select" className="form-input form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Number of Questions: <strong style={{ color: "var(--primary)" }}>{count}</strong></label>
          <input
            type="range" min={3} max={10} value={count} onChange={(e) => setCount(+e.target.value)}
            style={{ width: "100%", accentColor: "var(--primary)", marginTop: 6 }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 4 }}>
            <span>3 (Quick)</span><span>10 (Full)</span>
          </div>
        </div>

        <button
          id="generate-quiz-btn"
          className="btn btn-primary w-full"
          style={{ justifyContent: "center", padding: "13px" }}
          onClick={handleGenerate}
          disabled={generating}
        >
          <Sparkles size={16} />
          {generating ? "Generating Quiz…" : "Generate Quiz with AI"}
        </button>
      </div>
    </motion.div>
  );
}

function QuizQuestion({ question, index, total, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (i) => {
    if (answered) return;
    setSelected(i);
    setTimeout(() => onAnswer(i === question.correctIndex, i), 600);
  };

  const getOptionClass = (i) => {
    if (selected === null) return "quiz-option";
    if (i === question.correctIndex) return "quiz-option correct";
    if (i === selected && i !== question.correctIndex) return "quiz-option incorrect";
    return "quiz-option";
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      style={{ maxWidth: 640, margin: "0 auto" }}
    >
      <div className="quiz-progress-bar" style={{ marginBottom: "2rem" }}>
        <div className="quiz-progress-fill" style={{ width: `${((index) / total) * 100}%` }} />
      </div>

      <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
        Question {index + 1} of {total}
      </p>

      <div className="card" style={{ marginBottom: "1.5rem", padding: "1.75rem" }}>
        <h2 style={{ fontSize: "1.1rem", lineHeight: 1.5, fontWeight: 600 }}>{question.question}</h2>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {question.options.map((opt, i) => (
          <button
            key={i}
            id={`quiz-option-${i}`}
            className={getOptionClass(i)}
            onClick={() => handleSelect(i)}
            disabled={selected !== null}
          >
            <span style={{
              width: 28, height: 28, borderRadius: "50%", border: "2px solid currentColor",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.8rem", fontWeight: 700, marginRight: 12, flexShrink: 0,
            }}>
              {String.fromCharCode(65 + i)}
            </span>
            {opt}
          </button>
        ))}
      </div>

      {selected !== null && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: "1.25rem", padding: "1rem 1.25rem",
            background: selected === question.correctIndex ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${selected === question.correctIndex ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.2)"}`,
            borderRadius: "var(--radius-md)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            {selected === question.correctIndex
              ? <CheckCircle size={16} style={{ color: "var(--success)" }} />
              : <XCircle size={16} style={{ color: "var(--danger)" }} />}
            <strong style={{ fontSize: "0.875rem", color: selected === question.correctIndex ? "var(--success)" : "var(--danger)" }}>
              {selected === question.correctIndex ? "Correct!" : "Incorrect"}
            </strong>
          </div>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{question.explanation}</p>
        </motion.div>
      )}
    </motion.div>
  );
}

function QuizResults({ score, total, noteTitle, onRetry, onNew }) {
  const pct = Math.round((score / total) * 100);
  const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : pct >= 40 ? "📚" : "💪";
  const msg = pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good job!" : pct >= 40 ? "Keep studying!" : "Don't give up!";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      style={{ textAlign: "center", maxWidth: 480, margin: "0 auto" }}
    >
      <div style={{ fontSize: "5rem", marginBottom: "1rem" }}>{emoji}</div>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: 8 }}>{msg}</h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>from: {noteTitle}</p>

      <div className="card" style={{ marginBottom: "2rem", padding: "2rem" }}>
        <div style={{ display: "flex", justify: "center", gap: "2rem", justifyContent: "center" }}>
          <div>
            <div style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "var(--font-display)", background: "var(--gradient-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              {pct}%
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Score</div>
          </div>
          <div style={{ width: 1, background: "var(--color-border)" }} />
          <div>
            <div style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--success)" }}>
              {score}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Correct</div>
          </div>
          <div style={{ width: 1, background: "var(--color-border)" }} />
          <div>
            <div style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--danger)" }}>
              {total - score}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Wrong</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button id="retry-quiz-btn" className="btn btn-secondary" onClick={onRetry}><RotateCcw size={15} /> Retry Quiz</button>
        <button id="new-quiz-btn" className="btn btn-primary" onClick={onNew}>New Quiz <ChevronRight size={15} /></button>
      </div>
    </motion.div>
  );
}

export default function Quiz() {
  const { data: notes } = useNotes();
  const { add: saveResult } = useQuizResults();
  const { subjects } = useStudy();
  const [quiz, setQuiz] = useState(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [phase, setPhase] = useState("setup"); // setup | quiz | results

  const startQuiz = (questions, title) => {
    setQuiz(questions);
    setNoteTitle(title);
    setCurrentQ(0);
    setScore(0);
    setAnswered(false);
    setPhase("quiz");
  };

  const handleAnswer = async (correct) => {
    if (correct) setScore((s) => s + 1);
    setAnswered(true);
    setTimeout(() => {
      if (currentQ + 1 >= quiz.length) {
        const finalScore = correct ? score + 1 : score;
        saveResult({ score: Math.round((finalScore / quiz.length) * 100), total: quiz.length, noteTitle }).catch(() => {});
        setScore(finalScore);
        setPhase("results");
      } else {
        setCurrentQ((q) => q + 1);
        setAnswered(false);
      }
    }, 1500);
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <h1>AI Quiz Generator</h1>
        <p>Test your knowledge with AI-generated questions from your notes</p>
      </div>

      <AnimatePresence mode="wait">
        {phase === "setup" && (
          <motion.div key="setup" exit={{ opacity: 0 }}>
            <QuizSetup notes={notes} subjects={subjects} onStart={startQuiz} />
          </motion.div>
        )}
        {phase === "quiz" && quiz && (
          <motion.div key={`q-${currentQ}`}>
            <QuizQuestion
              question={quiz[currentQ]}
              index={currentQ}
              total={quiz.length}
              onAnswer={handleAnswer}
              answered={answered}
            />
          </motion.div>
        )}
        {phase === "results" && (
          <motion.div key="results">
            <QuizResults
              score={score}
              total={quiz.length}
              noteTitle={noteTitle}
              onRetry={() => { setCurrentQ(0); setScore(0); setAnswered(false); setPhase("quiz"); }}
              onNew={() => setPhase("setup")}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
