import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#13152a",
            color: "#f0f0ff",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "10px",
            fontFamily: "'Inter', sans-serif",
            fontSize: "0.875rem",
          },
          success: { iconTheme: { primary: "#00d4aa", secondary: "#0a0b14" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#0a0b14" } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
