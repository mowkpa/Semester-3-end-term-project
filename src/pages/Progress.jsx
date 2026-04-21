import { useMemo } from "react";
import { useSessions, useFlashcards, useNotes, useQuizResults } from "../hooks/useFirestore";
import { useStudy } from "../context/StudyContext";
import { motion } from "framer-motion";
import { format, subDays, eachDayOfInterval } from "date-fns";
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

const CHART_COLORS = ["#6c63ff", "#00d4aa", "#f59e0b", "#ec4899", "#3b82f6"];

export default function Progress() {
  const { data: sessions } = useSessions();
  const { data: flashcards } = useFlashcards();
  const { data: notes } = useNotes();
  const { data: quizResults } = useQuizResults();
  const { subjects } = useStudy();

  // Study time per day (last 30 days)
  const dailyData = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() });
    return days.map((d) => {
      const label = format(d, "MMM d");
      const dateStr = format(d, "yyyy-MM-dd");
      const mins = sessions
        .filter((s) => s.createdAt?.toDate && format(s.createdAt.toDate(), "yyyy-MM-dd") === dateStr)
        .reduce((acc, s) => acc + (s.duration || 0), 0);
      return { label, mins };
    });
  }, [sessions]);

  // Subject distribution
  const subjectData = useMemo(() => {
    const counts = {};
    sessions.forEach((s) => { counts[s.subject] = (counts[s.subject] || 0) + (s.duration || 0); });
    return subjects
      .filter((s) => counts[s.id])
      .map((s, i) => ({ name: s.label, value: counts[s.id], color: CHART_COLORS[i % CHART_COLORS.length] }));
  }, [sessions, subjects]);

  // Quiz performance over time
  const quizData = useMemo(() =>
    quizResults.slice(0, 10).reverse().map((r, i) => ({
      label: `Quiz ${i + 1}`,
      score: r.score || 0,
    })), [quizResults]);

  // Radar: study balance
  const radarData = useMemo(() =>
    subjects.map((s) => ({
      subject: s.label,
      sessions: sessions.filter((ses) => ses.subject === s.id).length,
      notes: notes.filter((n) => n.subject === s.id).length,
      cards: flashcards.filter((c) => c.subject === s.id).length,
    })), [subjects, sessions, notes, flashcards]);

  const totalMins = useMemo(() => sessions.reduce((a, s) => a + (s.duration || 0), 0), [sessions]);
  const avgQuiz = useMemo(() => {
    if (!quizResults.length) return 0;
    return Math.round(quizResults.reduce((a, r) => a + (r.score || 0), 0) / quizResults.length);
  }, [quizResults]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "#13152a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 14px" }}>
        <p style={{ color: "#9899b8", fontSize: "0.8rem" }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 600, fontSize: "0.875rem" }}>{p.value} {p.name === "mins" ? "min" : "%"}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <h1>Progress Analytics</h1>
        <p>Visualize your learning journey and track improvements</p>
      </div>

      {/* Summary stats */}
      <div className="stat-grid" style={{ marginBottom: "2rem" }}>
        {[
          { label: "Total Study Time", value: `${totalMins}m`, sub: `${Math.round(totalMins / 60 * 10) / 10}h total`, color: "var(--primary)" },
          { label: "Sessions Completed", value: sessions.length, sub: "all time", color: "var(--accent)" },
          { label: "Avg Quiz Score", value: `${avgQuiz}%`, sub: `${quizResults.length} quizzes taken`, color: "var(--warning)" },
          { label: "Notes Created", value: notes.length, sub: `${flashcards.length} flashcards`, color: "var(--info)" },
        ].map((s, i) => (
          <motion.div key={i} className="stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>{s.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Study time chart */}
      <motion.div className="chart-container" style={{ marginBottom: "1.5rem" }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <p className="chart-title">Daily Study Minutes — Last 30 Days</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="label" tick={{ fill: "#9899b8", fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fill: "#9899b8", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="mins" name="mins" stroke="#6c63ff" fill="url(#areaGrad)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Bottom row */}
      <div className="grid col-2" style={{ gap: "1.5rem", marginBottom: "1.5rem" }}>
        {/* Subject pie */}
        <motion.div className="chart-container" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <p className="chart-title">Study Time by Subject</p>
          {subjectData.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <p>No session data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={subjectData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {subjectData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v} min`, "Time"]} contentStyle={{ background: "#13152a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: "0.78rem", color: "#9899b8" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Quiz bar chart */}
        <motion.div className="chart-container" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
          <p className="chart-title">Quiz Scores Over Time</p>
          {quizData.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <p>No quiz results yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={quizData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" tick={{ fill: "#9899b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#9899b8", fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={{ background: "#13152a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} formatter={(v) => [`${v}%`, "Score"]} />
                <Bar dataKey="score" fill="url(#barGrad)" radius={[4, 4, 0, 0]}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6c63ff" />
                      <stop offset="100%" stopColor="#00d4aa" />
                    </linearGradient>
                  </defs>
                  {quizData.map((_, i) => <Cell key={i} fill={`hsl(${245 + i * 12}, 70%, 65%)`} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Radar chart */}
      <motion.div className="chart-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <p className="chart-title">Learning Balance by Subject</p>
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.06)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: "#9899b8", fontSize: 11 }} />
            <Radar name="Sessions" dataKey="sessions" stroke="#6c63ff" fill="#6c63ff" fillOpacity={0.2} />
            <Radar name="Notes" dataKey="notes" stroke="#00d4aa" fill="#00d4aa" fillOpacity={0.2} />
            <Radar name="Flashcards" dataKey="cards" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
            <Legend wrapperStyle={{ fontSize: "0.78rem", color: "#9899b8" }} />
            <Tooltip contentStyle={{ background: "#13152a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
          </RadarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
