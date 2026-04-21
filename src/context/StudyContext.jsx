import { createContext, useContext, useState, useCallback } from "react";

const StudyContext = createContext(null);

export const useStudy = () => {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used within StudyProvider");
  return ctx;
};

export function StudyProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState("all");

  const toggleSidebar = useCallback(() => setSidebarOpen((p) => !p), []);

  const subjects = [
    { id: "math", label: "Mathematics", color: "#6c63ff", emoji: "📐" },
    { id: "science", label: "Science", color: "#00d4aa", emoji: "🔬" },
    { id: "history", label: "History", color: "#f59e0b", emoji: "📜" },
    { id: "english", label: "English", color: "#ec4899", emoji: "📚" },
    { id: "other", label: "Other", color: "#3b82f6", emoji: "🗂" },
  ];

  return (
    <StudyContext.Provider value={{ sidebarOpen, toggleSidebar, activeSubject, setActiveSubject, subjects }}>
      {children}
    </StudyContext.Provider>
  );
}
