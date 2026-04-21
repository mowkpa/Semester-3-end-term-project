import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { chatWithAI } from "../services/geminiService";
import { motion } from "framer-motion";
import { Send, RotateCcw, Bot, User, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";

const SUGGESTIONS = [
  "Explain Newton's laws of motion with examples",
  "What's the difference between mitosis and meiosis?",
  "Help me understand the causes of World War I",
  "Explain the Pythagorean theorem",
  "What is photosynthesis and how does it work?",
  "Help me memorize the periodic table groups",
];

const INITIAL_MSG = {
  role: "ai",
  content: "👋 Hi! I'm **Aria**, your AI Study Companion. I'm here to help you understand any topic, explain concepts, answer questions, and make learning easier.\n\nWhat would you like to learn today?",
};

export default function Chat() {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMsg = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const allMsgs = [...messages, userMsg];
      const reply = await chatWithAI(allMsgs, msg);
      setMessages((prev) => [...prev, { role: "ai", content: reply }]);
    } catch (e) {
      toast.error(e.message);
      setMessages((prev) => [...prev, { role: "ai", content: "⚠️ Sorry, I couldn't respond. Please check your API key in `src/services/geminiService.js`." }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const initials = (userProfile?.displayName || "U").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="page-container animate-fadeIn" style={{ height: "calc(100vh - var(--topbar-height))", display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}>AI Tutor</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Ask Aria anything — available 24/7</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setMessages([INITIAL_MSG])} id="clear-chat-btn">
          <RotateCcw size={14} /> Clear
        </button>
      </div>

      <div className="chat-container" style={{ flex: 1 }}>
        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              className={`chat-message ${msg.role}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="chat-avatar" style={{
                background: msg.role === "ai" ? "var(--gradient-primary)" : "var(--color-surface-2)",
                border: msg.role === "user" ? "1px solid var(--color-border)" : "none",
              }}>
                {msg.role === "ai" ? <Bot size={16} /> : initials}
              </div>
              <div className="chat-bubble">
                {msg.role === "ai" ? (
                  <div style={{ fontSize: "0.9rem", lineHeight: 1.7 }}>
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p style={{ margin: "0 0 8px" }}>{children}</p>,
                        strong: ({ children }) => <strong style={{ color: "var(--text-primary)" }}>{children}</strong>,
                        code: ({ children }) => (
                          <code style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: 4, fontSize: "0.85em", fontFamily: "monospace" }}>
                            {children}
                          </code>
                        ),
                        ul: ({ children }) => <ul style={{ paddingLeft: "1.25rem", margin: "8px 0" }}>{children}</ul>,
                        ol: ({ children }) => <ol style={{ paddingLeft: "1.25rem", margin: "8px 0" }}>{children}</ol>,
                        li: ({ children }) => <li style={{ marginBottom: 4 }}>{children}</li>,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <span style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{msg.content}</span>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
            <motion.div className="chat-message ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="chat-avatar" style={{ background: "var(--gradient-primary)" }}>
                <Bot size={16} />
              </div>
              <div className="chat-bubble">
                <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "4px 0" }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{
                      width: 8, height: 8, borderRadius: "50%", background: "var(--primary-light)",
                      animation: `pulse 1.2s ease ${i * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions (only at start) */}
        {messages.length <= 1 && (
          <div style={{ padding: "0 1.5rem 1rem" }}>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 8 }}>
              <Sparkles size={12} style={{ display: "inline", marginRight: 4 }} />Try asking:
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)}
                  style={{
                    fontSize: "0.78rem", padding: "5px 12px", borderRadius: "var(--radius-full)",
                    background: "var(--color-surface-2)", border: "1px solid var(--color-border)",
                    color: "var(--text-secondary)", cursor: "pointer", transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.color = "var(--primary-light)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="chat-input-area">
          <textarea
            id="chat-input"
            ref={textareaRef}
            className="chat-input"
            placeholder="Ask Aria anything… (Shift+Enter for new line)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            id="chat-send-btn"
            className="btn btn-primary"
            style={{ padding: "10px 14px", borderRadius: "var(--radius-md)" }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
