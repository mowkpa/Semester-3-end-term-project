import { Menu, Bell } from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/planner": "Study Planner",
  "/notes": "Notes",
  "/flashcards": "Flashcards",
  "/quiz": "AI Quiz Generator",
  "/chat": "AI Tutor",
  "/progress": "Progress Analytics",
  "/settings": "Settings",
};

export default function Topbar() {
  const { toggleSidebar } = useStudy();
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || "StudyAI";

  return (
    <header className="topbar">
      <div className="flex items-center gap-3">
        <button className="btn-icon" onClick={toggleSidebar} id="sidebar-toggle-btn">
          <Menu size={18} />
        </button>
        <span className="topbar-title">{title}</span>
      </div>
      <div className="topbar-actions">
        <button className="btn-icon" id="notifications-btn">
          <Bell size={18} />
        </button>
      </div>
    </header>
  );
}
