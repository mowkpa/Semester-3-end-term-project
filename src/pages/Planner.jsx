import { useState, useCallback } from "react";
import { usePomodoro } from "../hooks/usePomodoro";
import { useSessions } from "../hooks/useFirestore";
import { useStudy } from "../context/StudyContext";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Plus, Trash2, Coffee } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

export default function Planner() {
  const { subjects } = useStudy();
  const { data: sessions, add: addSession, remove: removeSession } = useSessions();
  const [selectedSubject, setSelectedSubject] = useState("math");
  const [sessionLabel, setSessionLabel] = useState("");

  const handleComplete = useCallback(async (durationMins, sessionCount) => {
    try {
      await addSession({
        subject: selectedSubject,
        label: sessionLabel || "Pomodoro Session",
        duration: durationMins,
        type: "pomodoro",
      });
      toast.success(`🎉 Session complete! +${durationMins * 2} XP`);
    } catch {
      toast.error("Failed to save session");
    }
  }, [selectedSubject, sessionLabel, addSession]);

  const { mode, timeLeft, isRunning, sessions: pomodoroCount, progress, toggle, reset, switchMode, format: fmt, modeLabel } = usePomodoro(handleComplete);

  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  const modeColors = { work: "var(--primary)", short: "var(--accent)", long: "var(--warning)" };
  const color = modeColors[mode];

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <h1>Study Planner</h1>
        <p>Pomodoro timer + session tracker for deep focus</p>
      </div>

      <div className="grid col-2" style={{ alignItems: "start" }}>
        {/* Timer */}
        <motion.div className="card card-glow" style={{ textAlign: "center" }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* Mode selector */}
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: "1.5rem" }}>
            {[
              { key: "work", label: "🎯 Focus" },
              { key: "short", label: "☕ Short Break" },
              { key: "long", label: "🛌 Long Break" },
            ].map(({ key, label }) => (
              <button
                key={key}
                id={`mode-${key}`}
                className={`btn btn-sm ${mode === key ? "btn-primary" : "btn-ghost"}`}
                onClick={() => switchMode(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Ring */}
          <div className="timer-ring">
            <svg width="240" height="240" viewBox="0 0 240 240">
              <defs>
                <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6c63ff" />
                  <stop offset="100%" stopColor="#00d4aa" />
                </linearGradient>
              </defs>
              <circle className="timer-ring-bg" cx="120" cy="120" r={radius} fill="none" strokeWidth="10" />
              <circle
                className="timer-ring-progress"
                cx="120" cy="120" r={radius} fill="none" strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
              />
            </svg>
            <div>
              <div className="timer-display">{fmt(timeLeft)}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 4 }}>{modeLabel}</div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: "1.5rem" }}>
            <button className="btn btn-ghost btn-icon" onClick={reset} id="timer-reset-btn" style={{ padding: 12 }}>
              <RotateCcw size={18} />
            </button>
            <button
              id="timer-toggle-btn"
              className="btn btn-primary"
              style={{ padding: "12px 40px", fontSize: "1rem" }}
              onClick={toggle}
            >
              {isRunning ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {timeLeft === (mode === "work" ? 25 * 60 : mode === "short" ? 5 * 60 : 15 * 60) ? "Start" : "Resume"}</>}
            </button>
          </div>

          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
            <Coffee size={14} style={{ display: "inline", marginRight: 4 }} />
            Sessions completed today: <strong style={{ color: "var(--accent)" }}>{pomodoroCount}</strong>
          </div>
        </motion.div>

        {/* Session Config */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

          <div className="card">
            <h3 style={{ marginBottom: "1rem", fontSize: "1rem" }}>Session Settings</h3>
            <div className="form-group">
              <label className="form-label">Session Label</label>
              <input
                id="session-label"
                className="form-input"
                placeholder="e.g. Chapter 3 review"
                value={sessionLabel}
                onChange={(e) => setSessionLabel(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {subjects.map((s) => (
                  <button
                    key={s.id}
                    id={`subject-${s.id}`}
                    onClick={() => setSelectedSubject(s.id)}
                    style={{
                      padding: "6px 14px", borderRadius: "var(--radius-full)", fontSize: "0.8rem",
                      fontWeight: 600, border: `2px solid ${selectedSubject === s.id ? s.color : "var(--color-border)"}`,
                      background: selectedSubject === s.id ? `${s.color}20` : "transparent",
                      color: selectedSubject === s.id ? s.color : "var(--text-secondary)",
                      cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    {s.emoji} {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "1rem", fontSize: "1rem" }}>
              Recent Sessions ({sessions.length})
            </h3>
            {sessions.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No sessions yet. Start your first timer!</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
                {sessions.slice(0, 10).map((s) => (
                  <div key={s.id}
                    style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                      background: "var(--color-surface-2)", borderRadius: "var(--radius-md)",
                      border: "1px solid var(--color-border)",
                    }}>
                    <span style={{ fontSize: "1.2rem" }}>
                      {subjects.find((sb) => sb.id === s.subject)?.emoji || "📚"}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>{s.label || "Study Session"}</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        {s.createdAt?.toDate ? format(s.createdAt.toDate(), "MMM d, h:mm a") : "Just now"}
                      </div>
                    </div>
                    <span className="badge badge-purple">{s.duration} min</span>
                    <button
                      className="btn-icon"
                      style={{ padding: 6 }}
                      onClick={() => removeSession(s.id).then(() => toast.success("Removed"))}
                    >
                      <Trash2 size={13} style={{ color: "var(--danger)" }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
