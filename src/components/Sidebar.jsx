import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Brain, Zap, BarChart2,
  StickyNote, Timer, LogOut, Settings, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStudy } from "../context/StudyContext";
import toast from "react-hot-toast";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
  { icon: Timer, label: "Study Planner", to: "/planner" },
  { icon: StickyNote, label: "Notes", to: "/notes" },
  { icon: Brain, label: "Flashcards", to: "/flashcards" },
  { icon: Zap, label: "AI Quiz", to: "/quiz" },
  { icon: BookOpen, label: "AI Tutor", to: "/chat" },
  { icon: BarChart2, label: "Progress", to: "/progress" },
];

export default function Sidebar() {
  const { user, userProfile, logout } = useAuth();
  const { sidebarOpen, toggleSidebar } = useStudy();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out!");
    navigate("/login");
  };

  const initials = (userProfile?.displayName || user?.email || "U")
    .split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🎓</div>
        <span>StudyAI</span>
        <button
          className="btn-icon"
          onClick={toggleSidebar}
          style={{ marginLeft: "auto", display: "none" }}
          id="sidebar-close-btn"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <span className="nav-section-label">Main Menu</span>
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => { if (window.innerWidth < 768) toggleSidebar(); }}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
        <span className="nav-section-label" style={{ marginTop: "8px" }}>Account</span>
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <Settings size={16} />
          Settings
        </NavLink>
      </nav>

      {/* User card */}
      <div className="sidebar-bottom">
        <div className="user-card" onClick={handleLogout} title="Click to sign out">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{userProfile?.displayName || "Student"}</div>
            <div className="user-email">{user?.email}</div>
          </div>
          <LogOut size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  );
}
