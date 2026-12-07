import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGES, type LanguageCode } from "../data/maelysProfile";

export type VoiceConnectionState = "idle" | "connecting" | "connected" | "error";

export interface TranscriptEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  return bytesToBase64(new Uint8Array(buffer));
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

function base64ToFloat32Pcm(base64: string): Float32Array<ArrayBuffer> {
  const buffer = base64ToArrayBuffer(base64);
  const view = new DataView(buffer);
  const sampleCount = Math.floor(buffer.byteLength / 2);
  const float32 = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function encodeWavBase64(chunks: Float32Array[], sampleRate = 16000): string {
  let totalSamples = 0;
  for (const chunk of chunks) {
    totalSamples += chunk.length;
  }
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      const clamped = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(
        offset,
        clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff,
        true
      );
      offset += 2;
    }
  }

  return bytesToBase64(new Uint8Array(buffer));
}

export function useLiveVoice(language: LanguageCode) {
  const [status, setStatus] = useState<VoiceConnectionState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const modeRef = useRef<"live-ws" | "serverless">("live-ws");
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const languageRef = useRef<LanguageCode>(language);
  const pendingPromptRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const micLevelRef = useRef<number>(0);
  const transcriptsRef = useRef<TranscriptEntry[]>([]);
  const statusRef = useRef<VoiceConnectionState>("idle");

  // Serverless VAD state
  const preRollRef = useRef<Float32Array[]>([]);
  const speechChunksRef = useRef<Float32Array[]>([]);
  const isUserSpeakingRef = useRef<boolean>(false);
  const lastSpeechAtRef = useRef<number>(0);
  const speechStartedAtRef = useRef<number>(0);
  const isProcessingTurnRef = useRef<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    transcriptsRef.current = transcripts;
  }, [transcripts]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const stopPlayback = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsSpeaking(false);
  }, []);

  const cleanupMediaAndSocket = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopPlayback();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    analyserRef.current = null;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    preRollRef.current = [];
    speechChunksRef.current = [];
    isUserSpeakingRef.current = false;
    isProcessingTurnRef.current = false;
    micLevelRef.current = 0;
    setAudioLevel(0);
    setIsSpeaking(false);
  }, [stopPlayback]);

  useEffect(() => {
    return () => {
      cleanupMediaAndSocket();
    };
  }, [cleanupMediaAndSocket]);

  const appendTranscript = useCallback(
    (role: "user" | "assistant", chunk: string, merge = true) => {
      if (!chunk) return;
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        if (merge && last && last.role === role) {
          const needsSpace =
            last.text.length > 0 &&
            !/\s$/.test(last.text) &&
            !/^[\s.,!?;:'"’)\]-]/.test(chunk);
          const merged = `${last.text}${needsSpace ? " " : ""}${chunk}`;
          return [...prev.slice(0, -1), { ...last, text: merged }];
        }
        return [
          ...prev,
          {
            id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role,
            text: chunk.trimStart(),
          },
        ];
      });
    },
    []
  );

  const playPcmChunk = useCallback((base64Audio: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      outputCtx.resume().catch(() => {});
    }

    const float32 = base64ToFloat32Pcm(base64Audio);
    if (float32.length === 0) return;

    const audioBuffer = outputCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(analyser);

    const now = outputCtx.currentTime;
    const startAt = Math.max(now + 0.01, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    setIsSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
      }
    };

    source.start(startAt);
  }, []);

  const playWavAudio = useCallback(async (base64Wav: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      await outputCtx.resume().catch(() => {});
    }

    const arrayBuffer = base64ToArrayBuffer(base64Wav);
    const decoded = await outputCtx.decodeAudioData(arrayBuffer);

    const source = outputCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(analyser);

    activeSourcesRef.current.add(source);
    setIsSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
      }
    };

    source.start(0);
  }, []);

  const startVisualizerLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const dataArray = new Uint8Array(64);
    const tick = () => {
      let outLevel = 0;
      if (analyserRef.current && activeSourcesRef.current.size > 0) {
        analyserRef.current.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] - 128) / 128;
          sum += v * v;
        }
        outLevel = Math.min(1, Math.sqrt(sum / dataArray.length) * 3.2);
      }
      const combined = Math.max(
        outLevel,
        isMutedRef.current ? 0 : micLevelRef.current
      );
      setAudioLevel((prev) => prev * 0.65 + combined * 0.35);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const sendServerlessTurn = useCallback(
    async (payload: {
      text?: string;
      audioBase64?: string;
      audioMimeType?: string;
      isGreeting?: boolean;
    }) => {
      if (isProcessingTurnRef.current) return;
      isProcessingTurnRef.current = true;

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch("/api/voice-turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            lang: languageRef.current,
            text: payload.text,
            audioBase64: payload.audioBase64,
            audioMimeType: payload.audioMimeType,
            isGreeting: payload.isGreeting,
            history: transcriptsRef.current.map((t) => ({
              role: t.role,
              text: t.text,
            })),
          }),
        });

        const data = (await res.json()) as {
          userText?: string;
          assistantText?: string;
          audioBase64?: string | null;
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || "Erreur serveur lors de l'échange vocal.");
        }

        if (payload.audioBase64 && data.userText) {
          appendTranscript("user", data.userText, false);
        }

        if (data.assistantText) {
          appendTranscript("assistant", data.assistantText, false);
        }

        if (data.audioBase64) {
          stopPlayback();
          await playWavAudio(data.audioBase64);
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Impossible de joindre l'assistante vocale."
          );
        }
      } finally {
        isProcessingTurnRef.current = false;
        abortControllerRef.current = null;
      }
    },
    [appendTranscript, playWavAudio, stopPlayback]
  );

  const attachServerlessMicVad = useCallback(
    (stream: MediaStream, inputCtx: AudioContext) => {
      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const VOICE_RMS_THRESHOLD = 0.022;
      const SILENCE_HOLD_MS = 1050;
      const MAX_TURN_MS = 15000;

      processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        const samples = new Float32Array(input);

        let sum = 0;
        for (let i = 0; i < samples.length; i += 8) {
          sum += samples[i] * samples[i];
        }
        const rms = Math.sqrt(sum / (samples.length / 8));
        micLevelRef.current = Math.min(1, rms * 4.5);

        if (
          isMutedRef.current ||
          isProcessingTurnRef.current ||
          activeSourcesRef.current.size > 0
        ) {
          isUserSpeakingRef.current = false;
          speechChunksRef.current = [];
          return;
        }

        const now = performance.now();

        if (!isUserSpeakingRef.current) {
          preRollRef.current.push(samples);
          if (preRollRef.current.length > 2) {
            preRollRef.current.shift();
          }

          if (rms > VOICE_RMS_THRESHOLD) {
            isUserSpeakingRef.current = true;
            speechStartedAtRef.current = now;
            lastSpeechAtRef.current = now;
            speechChunksRef.current = [...preRollRef.current];
            preRollRef.current = [];
          }
        } else {
          speechChunksRef.current.push(samples);
          if (rms > VOICE_RMS_THRESHOLD * 0.75) {
            lastSpeechAtRef.current = now;
          }

          const silenceDuration = now - lastSpeechAtRef.current;
          const totalDuration = now - speechStartedAtRef.current;

          if (
            (silenceDuration >= SILENCE_HOLD_MS &&
              speechChunksRef.current.length >= 3) ||
            totalDuration >= MAX_TURN_MS
          ) {
            const captured = speechChunksRef.current;
            isUserSpeakingRef.current = false;
            speechChunksRef.current = [];
            const wavBase64 = encodeWavBase64(captured, 16000);
            void sendServerlessTurn({
              audioBase64: wavBase64,
              audioMimeType: "audio/wav",
            });
          }
        }
      };

      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);
    },
    [sendServerlessTurn]
  );

  const startServerlessSession = useCallback(
    async (
      stream: MediaStream | null,
      inputCtx: AudioContext,
      options?: { initialPrompt?: string; skipGreeting?: boolean }
    ) => {
      modeRef.current = "serverless";
      setStatus("connected");
      startVisualizerLoop();

      if (stream) {
        attachServerlessMicVad(stream, inputCtx);
      } else {
        setIsMuted(true);
      }

      if (options?.initialPrompt) {
        const prompt = options.initialPrompt;
        appendTranscript("user", prompt, false);
        await sendServerlessTurn({ text: prompt });
      } else if (!options?.skipGreeting) {
        const activeLang = LANGUAGES.find((l) => l.code === languageRef.current);
        if (activeLang) {
          await sendServerlessTurn({
            text: activeLang.greetingPrompt,
            isGreeting: true,
          });
        }
      }
    },
    [
      appendTranscript,
      attachServerlessMicVad,
      sendServerlessTurn,
      startVisualizerLoop,
    ]
  );

  const startSession = useCallback(
    async (options?: { initialPrompt?: string; skipGreeting?: boolean }) => {
      if (statusRef.current === "connecting" || statusRef.current === "connected") {
        return;
      }

      setErrorMessage(null);
      setStatus("connecting");
      if (options?.initialPrompt) {
        pendingPromptRef.current = options.initialPrompt;
      }

      try {
        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;

        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.connect(outputCtx.destination);
        analyserRef.current = analyser;

        let stream: MediaStream | null = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
        } catch {
          stream = null;
        }
        streamRef.current = stream;

        // Detect whether backend supports persistent Live WebSockets or Vercel Serverless
        let backendMode: "live-ws" | "serverless" = "serverless";
        let hasApiKey = true;
        try {
          const healthRes = await fetch("/api/health");
          if (healthRes.ok) {
            const health = (await healthRes.json()) as {
              mode?: string;
              hasApiKey?: boolean;
            };
            backendMode = health.mode === "live-ws" ? "live-ws" : "serverless";
            if (typeof health.hasApiKey === "boolean") {
              hasApiKey = health.hasApiKey;
            }
          }
        } catch {
          backendMode = "serverless";
        }

        if (!hasApiKey) {
          setErrorMessage(
            "La clé GEMINI_API_KEY n'est pas configurée côté serveur (Variables d'environnement Vercel ou Settings > Secrets)."
          );
          setStatus("error");
          cleanupMediaAndSocket();
          return;
        }

        if (backendMode === "serverless") {
          const initial = pendingPromptRef.current || undefined;
          pendingPromptRef.current = null;
          await startServerlessSession(stream, inputCtx, {
            initialPrompt: initial,
            skipGreeting: options?.skipGreeting,
          });
          return;
        }

        // Persistent Node server: connect to Gemini Live WebSocket
        modeRef.current = "live-ws";
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/api/live?lang=${encodeURIComponent(
          languageRef.current
        )}&voice=Kore`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        let wsOpened = false;

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === "ready") {
            wsOpened = true;
            setStatus("connected");
            startVisualizerLoop();

            if (stream && inputCtxRef.current) {
              const source = inputCtxRef.current.createMediaStreamSource(stream);
              const processor = inputCtxRef.current.createScriptProcessor(
                4096,
                1,
                1
              );
              processorRef.current = processor;

              processor.onaudioprocess = (e) => {
                const samples = e.inputBuffer.getChannelData(0);
                let sum = 0;
                for (let i = 0; i < samples.length; i += 8) {
                  sum += samples[i] * samples[i];
                }
                const rms = Math.sqrt(sum / (samples.length / 8));
                micLevelRef.current = Math.min(1, rms * 4.5);

                if (
                  isMutedRef.current ||
                  wsRef.current?.readyState !== WebSocket.OPEN
                ) {
                  return;
                }
                const base64 = pcmFloat32ToBase64(samples);
                wsRef.current.send(JSON.stringify({ type: "audio", data: base64 }));
              };

              const silentGain = inputCtxRef.current.createGain();
              silentGain.gain.value = 0;
              source.connect(processor);
              processor.connect(silentGain);
              silentGain.connect(inputCtxRef.current.destination);
            } else {
              setIsMuted(true);
            }

            if (pendingPromptRef.current) {
              const prompt = pendingPromptRef.current;
              pendingPromptRef.current = null;
              appendTranscript("user", prompt, false);
              ws.send(JSON.stringify({ type: "text", text: prompt }));
            } else if (!options?.skipGreeting) {
              const activeLang = LANGUAGES.find(
                (l) => l.code === languageRef.current
              );
              if (activeLang) {
                ws.send(
                  JSON.stringify({ type: "text", text: activeLang.greetingPrompt })
                );
              }
            }
          } else if (msg.type === "audio" && msg.data) {
            playPcmChunk(msg.data);
          } else if (msg.type === "inputTranscript" && msg.text) {
            appendTranscript("user", msg.text, true);
          } else if (msg.type === "outputTranscript" && msg.text) {
            appendTranscript("assistant", msg.text, true);
          } else if (msg.type === "interrupted") {
            stopPlayback();
          } else if (msg.type === "error") {
            setErrorMessage(msg.message || "Erreur lors de la session vocale.");
            setStatus("error");
            cleanupMediaAndSocket();
          } else if (msg.type === "closed") {
            setStatus("idle");
            cleanupMediaAndSocket();
          }
        };

        ws.onerror = async () => {
          if (!wsOpened && inputCtxRef.current) {
            // Fallback gracefully to serverless mode if WebSocket proxy isn't supported
            wsRef.current = null;
            const initial = pendingPromptRef.current || undefined;
            pendingPromptRef.current = null;
            await startServerlessSession(stream, inputCtxRef.current, {
              initialPrompt: initial,
              skipGreeting: options?.skipGreeting,
            });
            return;
          }
          setErrorMessage("Connexion WebSocket interrompue.");
          setStatus("error");
          cleanupMediaAndSocket();
        };

        ws.onclose = () => {
          if (!wsOpened) return;
          setStatus((current) => (current === "error" ? "error" : "idle"));
          cleanupMediaAndSocket();
        };
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Impossible d'initialiser l'audio du navigateur.";
        setErrorMessage(msg);
        setStatus("error");
        cleanupMediaAndSocket();
      }
    },
    [
      appendTranscript,
      cleanupMediaAndSocket,
      playPcmChunk,
      startServerlessSession,
      startVisualizerLoop,
      stopPlayback,
    ]
  );

  const stopSession = useCallback(() => {
    cleanupMediaAndSocket();
    setStatus("idle");
  }, [cleanupMediaAndSocket]);

  const sendTextMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (statusRef.current === "connected") {
        if (
          modeRef.current === "live-ws" &&
          wsRef.current?.readyState === WebSocket.OPEN
        ) {
          appendTranscript("user", trimmed, false);
          wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
          return;
        }
        if (modeRef.current === "serverless") {
          appendTranscript("user", trimmed, false);
          await sendServerlessTurn({ text: trimmed });
          return;
        }
      }

      await startSession({ initialPrompt: trimmed, skipGreeting: true });
    },
    [appendTranscript, sendServerlessTurn, startSession]
  );

  useEffect(() => {
    languageRef.current = language;
    if (
      modeRef.current === "live-ws" &&
      wsRef.current?.readyState === WebSocket.OPEN &&
      status === "connected"
    ) {
      wsRef.current.send(JSON.stringify({ type: "language", lang: language }));
    }
  }, [language, status]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  return {
    status,
    isMuted,
    isSpeaking,
    audioLevel,
    errorMessage,
    transcripts,
    startSession,
    stopSession,
    sendTextMessage,
    toggleMute,
    clearTranscripts,
  };
}
