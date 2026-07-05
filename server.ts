import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please add it in AI Studio Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies
  app.use(express.json());

  // API endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Nova AI Backend is online" });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getGeminiClient();

      // Formulate contents with optional dialogue history
      const contents: any[] = [];
      if (history && Array.isArray(history)) {
        for (const item of history) {
          if (item.role && item.text) {
            contents.push({
              role: item.role === "assistant" ? "model" : "user",
              parts: [{ text: item.text }]
            });
          }
        }
      }

      // Add current message
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: "You are Nova, an advanced, premium, futuristic AI Voice Assistant. " +
            "Your output will be read aloud to the user using text-to-speech, so please observe these guidelines: " +
            "1. Be extremely concise, conversational, and smooth. Limit your response to 1 to 3 friendly sentences. " +
            "2. DO NOT use lists, complex lists, emojis, asterisks (*), hashtags (#), or table formatting. Use normal, clean prose and simple punctuation. " +
            "3. Speak with a helpful, intelligent, futuristic, and reassuringly calm persona.",
          temperature: 0.7,
        }
      });

      const reply = response.text || "I am listening. What's on your mind?";
      res.json({ reply });
    } catch (error: any) {
      console.error("Gemini API backend error:", error);
      res.status(500).json({ error: error?.message || "Failed to communicate with the Gemini AI service." });
    }
  });

  // Serve static assets or use Vite's development middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nova AI Server is active and listening at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start the Express server:", err);
});
