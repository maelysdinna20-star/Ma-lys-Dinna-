import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGES, type LanguageCode } from "../data/maelysProfile";

export type VoiceConnectionState = "idle" | "connecting" | "connected" | "error";

export interface TranscriptEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

export function useLiveVoice(language: LanguageCode) {
  const [status, setStatus] = useState<VoiceConnectionState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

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

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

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
    (role: "user" | "assistant", chunk: string) => {
      const cleaned = chunk;
      if (!cleaned) return;
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === role) {
          const needsSpace =
            last.text.length > 0 &&
            !/\s$/.test(last.text) &&
            !/^[\s.,!?;:'"’)\]-]/.test(cleaned);
          const merged = `${last.text}${needsSpace ? " " : ""}${cleaned}`;
          return [...prev.slice(0, -1), { ...last, text: merged }];
        }
        return [
          ...prev,
          {
            id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role,
            text: cleaned.trimStart(),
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

  const startVisualizerLoop = useCallback(() => {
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
      const combined = Math.max(outLevel, isMutedRef.current ? 0 : micLevelRef.current);
      setAudioLevel((prev) => prev * 0.65 + combined * 0.35);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startSession = useCallback(
    async (options?: { initialPrompt?: string; skipGreeting?: boolean }) => {
      if (status === "connecting" || status === "connected") return;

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
          // Allow text-only live audio playback even if microphone is denied
          stream = null;
        }
        streamRef.current = stream;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/api/live?lang=${encodeURIComponent(
          languageRef.current
        )}&voice=Kore`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === "ready") {
            setStatus("connected");
            startVisualizerLoop();

            if (stream && inputCtxRef.current) {
              const source = inputCtxRef.current.createMediaStreamSource(stream);
              const processor = inputCtxRef.current.createScriptProcessor(4096, 1, 1);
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

              // Keep processor alive without echoing mic to speakers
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
              appendTranscript("user", prompt);
              ws.send(JSON.stringify({ type: "text", text: prompt }));
            } else if (!options?.skipGreeting) {
              const activeLang = LANGUAGES.find((l) => l.code === languageRef.current);
              if (activeLang) {
                ws.send(
                  JSON.stringify({ type: "text", text: activeLang.greetingPrompt })
                );
              }
            }
          } else if (msg.type === "audio" && msg.data) {
            playPcmChunk(msg.data);
          } else if (msg.type === "inputTranscript" && msg.text) {
            appendTranscript("user", msg.text);
          } else if (msg.type === "outputTranscript" && msg.text) {
            appendTranscript("assistant", msg.text);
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

        ws.onerror = () => {
          setErrorMessage("Connexion WebSocket interrompue.");
          setStatus("error");
          cleanupMediaAndSocket();
        };

        ws.onclose = () => {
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
      startVisualizerLoop,
      status,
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

      if (wsRef.current?.readyState === WebSocket.OPEN && status === "connected") {
        appendTranscript("user", trimmed);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
      } else {
        await startSession({ initialPrompt: trimmed, skipGreeting: true });
      }
    },
    [appendTranscript, startSession, status]
  );

  useEffect(() => {
    languageRef.current = language;
    if (wsRef.current?.readyState === WebSocket.OPEN && status === "connected") {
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
