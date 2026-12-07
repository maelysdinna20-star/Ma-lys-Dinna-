import type { IncomingMessage, ServerResponse } from "node:http";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildSystemInstruction } from "./_maelysContext";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export interface VoiceTurnRequest {
  lang?: string;
  text?: string;
  audioBase64?: string;
  audioMimeType?: string;
  isGreeting?: boolean;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
}

export interface VoiceTurnResult {
  userText: string;
  assistantText: string;
  audioBase64: string | null;
  audioMimeType: string;
}

export async function processVoiceTurn(
  body: VoiceTurnRequest
): Promise<VoiceTurnResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "La clé GEMINI_API_KEY n'est pas configurée côté serveur (Variables d'environnement Vercel ou Secrets)."
    );
  }

  const lang = body.lang || "fr";
  let userText = (body.text || "").trim();

  if (body.audioBase64) {
    const transcribeResp = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: body.audioMimeType || "audio/wav",
              data: body.audioBase64,
            },
          },
          {
            text: "Transcribe this speech accurately in its spoken language (French, English, Spanish, or Creole). Return only the exact transcript text, or an empty string if there is only silence or background noise.",
          },
        ],
      },
    });
    userText = (transcribeResp.text || "").trim();
  }

  if (!userText) {
    return {
      userText: "",
      assistantText: "",
      audioBase64: null,
      audioMimeType: "audio/wav",
    };
  }

  const historyContents = (body.history || [])
    .slice(-10)
    .filter((item) => item.text?.trim())
    .map((item) => ({
      role: item.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: item.text }],
    }));

  historyContents.push({
    role: "user" as const,
    parts: [{ text: userText }],
  });

  const chatResp = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: historyContents,
    config: {
      systemInstruction: buildSystemInstruction(lang),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const assistantText = (chatResp.text || "").trim();
  if (!assistantText) {
    throw new Error("Aucune réponse générée par le modèle.");
  }

  const ttsResp = await ttsAi.models.generateContent({
    model: "gemini-3.8-flash-lite-tts",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: assistantText,
            speechMetadata: {
              style:
                "Warm, poised, articulate, professional feminine executive voice",
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Kore" },
        },
      },
    },
  });

  const audioData =
    ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;

  return {
    userText: body.isGreeting ? "" : userText,
    assistantText,
    audioBase64: audioData,
    audioMimeType: "audio/wav",
  };
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<VoiceTurnRequest> {
  if (req.body && typeof req.body === "object") {
    return req.body as VoiceTurnRequest;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? (JSON.parse(raw) as VoiceTurnRequest) : {};
}

export default async function handler(
  req: IncomingMessage & { method?: string; body?: unknown },
  res: ServerResponse
) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await processVoiceTurn(body);
    res.statusCode = 200;
    res.end(JSON.stringify(result));
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Erreur lors du traitement de la requête vocale.";
    res.statusCode = 500;
    res.end(JSON.stringify({ error: message }));
  }
}
