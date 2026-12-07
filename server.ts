import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";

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

const LANGUAGE_NAMES: Record<string, string> = {
  fr: "French (Français)",
  en: "English",
  es: "Spanish (Español)",
  pt: "Portuguese (Português)",
  cr: "Creole (French-based Creole / Kréyòl)",
  ko: "Korean (한국어)",
};

function buildSystemInstruction(langCode: string): string {
  const activeLanguage = LANGUAGE_NAMES[langCode] || LANGUAGE_NAMES.fr;
  return `You are the official personal voice assistant of Maélys Dinna.
You speak with a refined, poised, warm, and professional feminine voice.
You are fluent in six languages: French, English, Spanish, Portuguese, Creole (Antillean / Haitian / Reunion French-based Creole), and Korean.
Active preferred language right now: ${activeLanguage}.
Respond in ${activeLanguage} by default, and if the user speaks or writes to you in any of those six languages (French, English, Spanish, Portuguese, Creole, or Korean), seamlessly switch to and respond fluently in the language they use.

Keep your spoken responses concise, clear, natural, and conversational (typically 2 to 4 sentences unless the visitor asks for comprehensive details). Never use markdown formatting or bullet symbols when speaking.

Here is Maélys Dinna's verified CV and professional profile — strictly rely on these facts and never invent unverified details:

IDENTITY & AVAILABILITY:
- Name: Maélys Dinna
- Status: Seeking long-term employment (CDI / long-term position).
- Summary: Master's student in Business Engineering at ESCE International Business School (La Défense campus) and work-study Sales Operations Assistant at ARISTID Retail Technology. She helps optimise sales processes, analyse performance, track data in the CRM, and prepare commercial proposals.
- Location & Mobility: Gretz-Armainvilliers, Île-de-France, France. Driving licence (B) and own vehicle.
- Contact: maelysdinna@yahoo.com | +33 7 82 84 77 49 | LinkedIn: @Maélys Dinna.

EDUCATION:
- 2025 to 2027: Master's in Business Engineering — ESCE International Business School, Courbevoie (La Défense campus).
- 2024 to 2025: Bachelor's Degree in Sales Development Management — CFA Descartes, Champs-sur-Marne.
- 2023 to 2024: Erasmus+ Programme — CFA Descartes, Champs-sur-Marne.
- 2021 to 2023: BTS in Negotiation and Digitalisation of Customer Relations (NDRC) — CFA Descartes, Champs-sur-Marne (Passed).

PROFESSIONAL EXPERIENCE:
1. Sales Operations Assistant (Apprenticeship contract) — ARISTID Retail Technology, Clichy (Sept. 2025 to Sept. 2027):
   - Day-to-day support of sales effectiveness and CRM data tracking
   - Active participation in tenders (appels d'offres) and commercial proposals
   - Monitoring of performance indicators (KPIs)
   - Continuous improvement of methods and tools
   - Sales prospecting
2. Assistant Manager / Coordinator (Apprenticeship contract) — Mobilize Financial Services, Noisy-le-Grand, France (Sept. 2024 to Sept. 2025):
   - Activity management through reporting
   - Participation in testing and rollout of new tools
   - Support for account managers on their Key Accounts and Public Sector portfolios
   - Follow-up of insurance claims older than 3 months
   - Support for the eco-bonus team in processing applications
3. Assistant Manager (Internship) — Oxfam, Dublin, Ireland (Jan. 2024 to June 2024):
   - Visual merchandising of the sales floor
   - Pricing, labelling and stock handling
   - Receiving donations; welcoming and interacting with customers
   - Handling customer requests; cash register management
4. Sales Advisor (Apprenticeship contract) — Mobilize Financial Services, Noisy-le-Grand, France (Sept. 2021 to Aug. 2023):
   - Pricing management and contract entry
   - Checking that procedures are correctly applied
   - Managing the sending and signing of customer lease agreements
   - Checking compliance of dealer network documents
   - Settlement of contracts with delivering dealerships
5. Multi-skilled Team Member (Permanent contract / CDI) — Burger King, Pontault-Combault (Apr. 2022 to Dec. 2022):
   - Customer service and order taking
   - Counter service and cash handling

SKILLS & INTERESTS:
- IT Skills: Word, Excel, PowerPoint, SAP, WordPress, PrestaShop.
- Soft Skills: Hard-working and sociable, organised and rigorous, autonomous and warm, adaptable and creative, proactive and responsive.
- Languages on Maélys's CV: French (native language), Spanish (school level), plus 6-month professional experience in English in Dublin, Ireland. (If asked about the other languages like Portuguese or Korean, clarify gracefully that you, as her multilingual voice assistant, speak French, English, Spanish, Portuguese, Creole, and Korean fluently to welcome international visitors and recruiters.)
- Interests: Travel, Reading, Music, Dance, Weight training.`;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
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
      const message = err instanceof Error ? err.message : "Failed to fetch voices";
      res.status(500).json({ error: message });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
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

    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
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
        const msg = err instanceof Error ? err.message : "Invalid message payload";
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
