import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";
import { buildSystemInstruction } from "./api/_maelysContext";
import { processVoiceTurn, type VoiceTurnRequest } from "./api/voice-turn";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// Dedicated Live API client configured for v1beta
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      mode: "live-ws",
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post("/api/voice-turn", async (req, res) => {
    try {
      const result = await processVoiceTurn(req.body as VoiceTurnRequest);
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Erreur lors du traitement de la requête vocale.";
      res.status(500).json({ error: message });
    }
  });

  app.get("/api/voices", async (_req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: "GEMINI_API_KEY is not configured." });
      return;
    }
    try {
      const { voices = [] } = await liveAi.voices.list({
        type: ["prebuilt"],
        gender: ["female"],
        page_size: 20,
      });
      res.json({ voices });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch voices";
      res.status(500).json({ error: message });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const reqUrl = new URL(
      request.url || "/",
      `http://${request.headers.host || "localhost"}`
    );
    if (reqUrl.pathname === "/api/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else if (isProduction) {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs: WebSocket, request) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message:
            "La clé API Gemini n'est pas configurée côté serveur. Vérifiez Settings > Secrets.",
        })
      );
      clientWs.close();
      return;
    }

    const reqUrl = new URL(
      request.url || "/",
      `http://${request.headers.host || "localhost"}`
    );
    const initialLang = reqUrl.searchParams.get("lang") || "fr";
    const voiceName = reqUrl.searchParams.get("voice") || "Kore";

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          systemInstruction: buildSystemInstruction(initialLang),
        },
        callbacks: {
          onopen: () => {
            sendSafe({ type: "ready", language: initialLang });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendSafe({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendSafe({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({ type: "audio", data: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              sendSafe({ type: "interrupted" });
            }
            if (content?.turnComplete) {
              sendSafe({ type: "turnComplete" });
            }
            if (content?.interactionStatus) {
              sendSafe({ type: "status", status: content.interactionStatus });
            }
          },
          onerror: (err: unknown) => {
            const msg =
              err instanceof Error
                ? err.message
                : "Une erreur est survenue avec la session vocale Gemini Live.";
            sendSafe({ type: "error", message: msg });
          },
          onclose: () => {
            if (!isClosing) {
              sendSafe({ type: "closed" });
            }
          },
        },
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Impossible de démarrer la session Gemini Live.";
      sendSafe({ type: "error", message: msg });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session) return;
      try {
        const payload = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          lang?: string;
        };

        if (payload.type === "audio" && payload.data) {
          session.sendRealtimeInput({
            audio: {
              data: payload.data,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } else if (payload.type === "text" && payload.text) {
          session.sendRealtimeInput({ text: payload.text });
        } else if (payload.type === "language" && payload.lang) {
          session.sendContextUpdate({
            systemInstruction: buildSystemInstruction(payload.lang),
          });
          sendSafe({ type: "languageUpdated", language: payload.lang });
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Invalid message payload";
        sendSafe({ type: "error", message: msg });
      }
    });

    clientWs.on("close", () => {
      isClosing = true;
      try {
        session?.close();
      } catch {
        // Session may already be closed
      }
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
