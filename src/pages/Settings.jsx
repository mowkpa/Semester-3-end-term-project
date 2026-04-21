import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateUserStats } from "../services/firestoreService";
import { updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import { motion } from "framer-motion";
import { User, Lock, Bell, Palette, Key, Save, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

export default function Settings() {
  const { user, userProfile, refreshProfile } = useAuth();
  const [name, setName] = useState(userProfile?.displayName || "");
  const [saving, setSaving] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [firebaseKey, setFirebaseKey] = useState("");

  const saveProfile = async () => {
    if (!name.trim()) return toast.error("Name cannot be empty");
    setSaving(true);
    try {
      await updateProfile(auth.currentUser, { displayName: name });
      await updateUserStats(user.uid, { displayName: name });
      await refreshProfile();
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const Section = ({ icon: Icon, title, children }) => (
    <motion.div className="card" style={{ marginBottom: "1.5rem" }}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "1px solid var(--color-border)" }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(108,99,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={18} style={{ color: "var(--primary)" }} />
        </div>
        <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2>
      </div>
      {children}
    </motion.div>
  );

  return (
    <div className="page-container animate-fadeIn" style={{ maxWidth: 720 }}>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account and API keys</p>
      </div>

      {/* Profile */}
      <Section icon={User} title="Profile">
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", marginBottom: "1.5rem" }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%", background: "var(--gradient-primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.5rem", fontWeight: 800, color: "white",
          }}>
            {(name[0] || "U").toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{userProfile?.displayName || "Student"}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{user?.email}</div>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Display Name</label>
          <input id="settings-name" className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </div>
        <div className="form-group">
          <label className="form-label">Email (read-only)</label>
          <input className="form-input" value={user?.email || ""} readOnly style={{ opacity: 0.6 }} />
        </div>
        <button id="save-profile-btn" className="btn btn-primary" onClick={saveProfile} disabled={saving}>
          <Save size={15} /> {saving ? "Saving…" : "Save Profile"}
        </button>
      </Section>

      {/* API Keys */}
      <Section icon={Key} title="API Keys">
        <div style={{
          background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.2)",
          borderRadius: "var(--radius-md)", padding: "1rem", marginBottom: "1.5rem",
        }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.7 }}>
            ⚠️ <strong>Important:</strong> You must configure your own API keys in the source files below.
            These keys are stored only in your local codebase and never sent to any server other than Google/Firebase.
          </p>
        </div>

        <div className="form-group">
          <label className="form-label">
            🔥 Firebase Config
            <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer"
              style={{ marginLeft: 8, fontSize: "0.72rem", color: "var(--primary)" }}>
              Open Console <ExternalLink size={11} style={{ display: "inline" }} />
            </a>
          </label>
          <code style={{ display: "block", background: "var(--color-surface-2)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", padding: "10px 14px", fontSize: "0.8rem", color: "var(--accent)" }}>
            src/firebase.js → firebaseConfig
          </code>
        </div>

        <div className="form-group">
          <label className="form-label">
            🤖 Gemini API Key
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
              style={{ marginLeft: 8, fontSize: "0.72rem", color: "var(--primary)" }}>
              Get Key <ExternalLink size={11} style={{ display: "inline" }} />
            </a>
          </label>
          <code style={{ display: "block", background: "var(--color-surface-2)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", padding: "10px 14px", fontSize: "0.8rem", color: "var(--accent)" }}>
            src/services/geminiService.js → API_KEY
          </code>
        </div>
      </Section>

      {/* Stats */}
      <Section icon={Bell} title="Your Stats">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
          {[
            { label: "Study Streak", value: `${userProfile?.studyStreak || 0} 🔥 days` },
            { label: "Total Minutes", value: `${userProfile?.totalMinutes || 0} min` },
            { label: "XP Earned", value: `${userProfile?.xp || 0} ✨ XP` },
          ].map((s, i) => (
            <div key={i} style={{ background: "var(--color-surface-2)", borderRadius: "var(--radius-md)", padding: "1rem", textAlign: "center" }}>
              <div style={{ fontWeight: 700, fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* About */}
      <Section icon={Palette} title="About">
        <div style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.8 }}>
          <p><strong style={{ color: "var(--text-primary)" }}>StudyAI</strong> — AI-powered Study Companion v1.0</p>
          <p>Built with React 18 + Vite, Firebase, Gemini AI, Framer Motion, and Recharts.</p>
          <p style={{ marginTop: 8 }}>
            <span className="badge badge-purple">React 18</span>{" "}
            <span className="badge badge-teal">Firebase</span>{" "}
            <span className="badge badge-blue">Gemini AI</span>{" "}
            <span className="badge badge-yellow">Recharts</span>
          </p>
        </div>
      </Section>
    </div>
  );
}
