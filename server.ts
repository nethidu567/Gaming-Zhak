import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Helper to get Gemini Client safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Stream Chat Endpoint
app.post("/api/chat/stream", async (req, res) => {
  try {
    const { history = [], message, image, persona, model = "NexaKeep lite", enableSearch = false } = req.body;
    const ai = getGeminiClient();

    let apiModel = "gemini-3.6-flash";
    if (model === "NexaKeep pro") {
      apiModel = "gemini-pro";
    } else if (model === "NexaKeep lite") {
      apiModel = "gemini-3.6-flash";
    } else if (model === "NexaKeep creative") {
      apiModel = "gemini-pro"; // Or another model mapped to creative
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // Format conversation history for Gemini API
    const contents: any[] = [];

    for (const h of history) {
      const parts: any[] = [];
      if (h.image && h.image.data && h.image.mimeType) {
        parts.push({
          inlineData: {
            data: h.image.data,
            mimeType: h.image.mimeType,
          },
        });
      }
      if (h.content) {
        parts.push({ text: h.content });
      }

      if (parts.length > 0) {
        contents.push({
          role: h.role === "assistant" ? "model" : "user",
          parts,
        });
      }
    }

    // Add current user prompt
    const currentParts: any[] = [];
    if (image && image.data && image.mimeType) {
      currentParts.push({
        inlineData: {
          data: image.data,
          mimeType: image.mimeType,
        },
      });
    }
    if (message) {
      currentParts.push({ text: message });
    }

    if (currentParts.length > 0) {
      contents.push({
        role: "user",
        parts: currentParts,
      });
    }

    const config: any = {};
    if (persona) {
      config.systemInstruction = persona;
    }
    if (enableSearch) {
      config.tools = [{ googleSearch: {} }];
    }
    if (model === "NexaKeep creative") {
      config.temperature = 0.9;
      config.topP = 0.95;
    }

    const responseStream = await ai.models.generateContentStream({
      model: apiModel,
      contents,
      config,
    });

    for await (const chunk of responseStream) {
      const text = chunk.text || "";
      const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks || null;
      res.write(`data: ${JSON.stringify({ text, groundingChunks })}\n\n`);
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Chat Stream Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message || "Failed to generate AI response." });
    } else {
      res.write(`data: ${JSON.stringify({ error: error.message || "Streaming error occurred." })}\n\n`);
      res.end();
    }
  }
});

// Text-to-Speech Endpoint
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: text.slice(0, 800) }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice || "Kore" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "Could not generate speech audio." });
    }
    res.json({ audio: base64Audio });
  } catch (error: any) {
    console.error("TTS Error:", error);
    res.status(500).json({ error: error.message || "TTS generation failed." });
  }
});

// Image Generation Endpoint
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio = "1:1" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    let imageUrl = null;
    let textResponse = "";

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textResponse += part.text;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "Image generation returned no image data." });
    }

    res.json({ imageUrl, text: textResponse });
  } catch (error: any) {
    console.error("Image Gen Error:", error);
    res.status(500).json({ error: error.message || "Image generation failed." });
  }
});

// Vite middleware & Static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Gemini Assistant server running on http://localhost:${PORT}`);
  });
}

startServer();
