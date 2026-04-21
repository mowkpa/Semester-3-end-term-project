import { useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useSessions, useFlashcards, useNotes, useQuizResults } from "../hooks/useFirestore";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Timer, Brain, StickyNote, Zap, ArrowRight, BookOpen } from "lucide-react";
import { format } from "date-fns";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="stat-icon" style={{ background: `${color}20` }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div className="stat-info">
        <div className="stat-value" style={{ color }}>{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { userProfile } = useAuth();
  const { data: sessions, loading: sLoad } = useSessions();
  const { data: flashcards } = useFlashcards();
  const { data: notes } = useNotes();
  const { data: quizResults } = useQuizResults();

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const totalMinutes = useMemo(
    () => sessions.reduce((acc, s) => acc + (s.duration || 0), 0),
    [sessions]
  );

  // Build last 7 days chart data
  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = format(d, "EEE");
      const dateStr = format(d, "yyyy-MM-dd");
      const mins = sessions
        .filter((s) => s.createdAt?.toDate && format(s.createdAt.toDate(), "yyyy-MM-dd") === dateStr)
        .reduce((acc, s) => acc + (s.duration || 0), 0);
      days.push({ label, mins });
    }
    return days;
  }, [sessions]);

  const avgQuizScore = useMemo(() => {
    if (!quizResults.length) return 0;
    return Math.round(quizResults.reduce((a, r) => a + (r.score || 0), 0) / quizResults.length);
  }, [quizResults]);

  const quickActions = [
    { icon: Timer, label: "Start Pomodoro", to: "/planner", color: "var(--primary)", desc: "Focus session" },
    { icon: Brain, label: "Study Cards", to: "/flashcards", color: "var(--accent)", desc: "Review flashcards" },
    { icon: Zap, label: "Take a Quiz", to: "/quiz", color: "var(--warning)", desc: "Test yourself" },
    { icon: BookOpen, label: "Ask AI Tutor", to: "/chat", color: "var(--info)", desc: "Get help now" },
  ];

  return (
    <div className="page-container animate-fadeIn">
      {/* Greeting */}
      <div className="dashboard-greeting">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          {greeting},{" "}
          <span>{userProfile?.displayName?.split(" ")[0] || "Student"} 👋</span>
        </motion.h1>
        <motion.p
          style={{ color: "var(--text-secondary)", marginTop: 4 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {format(new Date(), "EEEE, MMMM d")} · Keep up the great work!
        </motion.p>
      </div>

      {/* Streak */}
      <motion.div
        className="streak-card"
        style={{ marginBottom: "1.5rem" }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <span className="streak-flame">🔥</span>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem" }}>
            {userProfile?.studyStreak || 0} Day Streak
          </div>
          <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            Keep studying daily to maintain your streak!
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--warning)" }}>
            {userProfile?.xp || 0}
          </div>
          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>XP Points</div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="stat-grid">
        <StatCard icon={Timer} label="Minutes Studied" value={totalMinutes} color="var(--primary)" delay={0.15} />
        <StatCard icon={StickyNote} label="Notes Created" value={notes.length} color="var(--accent)" delay={0.2} />
        <StatCard icon={Brain} label="Flashcards" value={flashcards.length} color="var(--warning)" delay={0.25} />
        <StatCard icon={Zap} label="Avg Quiz Score" value={avgQuizScore ? `${avgQuizScore}%` : "—"} color="var(--info)" delay={0.3} />
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid col-2" style={{ marginBottom: "1.5rem" }}>
        <motion.div
          className="chart-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <p className="chart-title">Study Minutes — Last 7 Days</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="label" tick={{ fill: "#9899b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#9899b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#13152a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#f0f0ff" }}
                formatter={(v) => [`${v} mins`, "Study Time"]}
              />
              <Area type="monotone" dataKey="mins" stroke="#6c63ff" fill="url(#grad)" strokeWidth={2} dot={{ fill: "#6c63ff", r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="section-header">
            <span className="section-title">Quick Actions</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {quickActions.map(({ icon: Icon, label, to, color, desc }, i) => (
              <Link
                key={i}
                to={to}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                  background: "var(--color-surface)", border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)", textDecoration: "none", transition: "all 0.2s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = color; e.currentTarget.style.background = `${color}10`; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.background = "var(--color-surface)"; }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{label}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{desc}</div>
                </div>
                <ArrowRight size={14} style={{ color: "var(--text-muted)" }} />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Sessions */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
        <div className="section-header">
          <span className="section-title">Recent Sessions</span>
          <Link to="/planner" className="btn btn-ghost btn-sm">View all <ArrowRight size={13} /></Link>
        </div>
        {sLoad ? (
          <div className="page-loader" style={{ minHeight: 100 }}><div className="spinner" /></div>
        ) : sessions.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <div className="empty-state-icon">⏱️</div>
            <h3>No sessions yet</h3>
            <p>Start your first Pomodoro session to see it here.</p>
            <Link to="/planner" className="btn btn-primary btn-sm">Start Studying</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(108,99,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Timer size={16} style={{ color: "var(--primary)" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{s.subject || "General Study"}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {s.createdAt?.toDate ? format(s.createdAt.toDate(), "MMM d, h:mm a") : "—"}
                  </div>
                </div>
                <span className="badge badge-purple">{s.duration || 25} min</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
