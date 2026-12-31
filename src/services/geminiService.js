import { auth } from "../firebase";

async function request(operation, args) {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in to use AI tools.");
  const token = await user.getIdToken();
  const response = await fetch("/api/study", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ operation, args }),
  });
  if (!response.ok) throw new Error("AI service unavailable. Please try again later.");
  return (await response.json()).result;
}

export const chatWithAI = (...args) => request("chatWithAI", args);
export const generateQuizFromText = (...args) => request("generateQuizFromText", args);
export const generateFlashcardsFromText = (...args) => request("generateFlashcardsFromText", args);
export const summarizeNote = (...args) => request("summarizeNote", args);
