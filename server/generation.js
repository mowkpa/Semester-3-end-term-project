import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;
let model = null;

const getModel = () => {
  if (!model) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL });
  }
  return model;
};

export const chatWithAI = async (messages, userMessage) => {
  try {
    const m = getModel();
    const systemPrompt = `You are an expert AI Study Companion named "Aria". You help students learn effectively.
You explain concepts clearly, use examples, create mnemonics, and encourage students.
Keep responses concise but thorough. Use markdown for formatting when helpful.
If asked about a topic, provide structured explanations with examples.`;

    const history = messages
      .slice(0, -1)
      .map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

    const chat = m.startChat({
      history: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "I'm Aria, your AI Study Companion! I'm here to help you learn, understand concepts, prepare for exams, and make studying more effective. What would you like to explore today? 🎓" }] },
        ...history,
      ],
    });

    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  } catch {
    throw new Error("AI service unavailable. Please try again later.");
  }
};

export const generateQuizFromText = async (noteContent, subject, count = 5) => {
  try {
    const m = getModel();
    const prompt = `Generate ${count} multiple-choice questions from the following study notes.
Subject: ${subject}
Notes: ${noteContent}

Return a JSON array with this exact structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Brief explanation of why this is correct"
  }
]

Only return the JSON array, no other text.`;

    const result = await m.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Invalid response format");
    return JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("Failed to generate quiz. Please try again.");
  }
};

export const generateFlashcardsFromText = async (noteContent, count = 8) => {
  try {
    const m = getModel();
    const prompt = `Create ${count} flashcards from the following study notes.
Notes: ${noteContent}

Return a JSON array with this exact structure:
[
  {
    "front": "Question or term",
    "back": "Answer or definition"
  }
]

Only return the JSON array, no other text.`;

    const result = await m.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Invalid response format");
    return JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("Failed to generate flashcards. Please try again.");
  }
};

export const summarizeNote = async (noteContent) => {
  try {
    const m = getModel();
    const prompt = `Summarize the following study notes in a clear, structured format with key points.
Use markdown formatting with bullet points and bold for key terms.
Notes: ${noteContent}`;
    const result = await m.generateContent(prompt);
    return result.response.text();
  } catch {
    throw new Error("Failed to summarize. Please try again later.");
  }
};
