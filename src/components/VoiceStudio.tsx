import { FormEvent, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Phone, PhoneOff, Send, RotateCcw, AlertCircle } from "lucide-react";
import type { LanguageOption } from "../data/maelysProfile";
import type { TranscriptEntry, VoiceConnectionState } from "../hooks/useLiveVoice";

interface VoiceStudioProps {
  activeLang: LanguageOption;
  status: VoiceConnectionState;
  isMuted: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  errorMessage: string | null;
  transcripts: TranscriptEntry[];
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onSendText: (text: string) => void;
  onClear: () => void;
}

export function VoiceStudio({
  activeLang,
  status,
  isMuted,
  isSpeaking,
  audioLevel,
  errorMessage,
  transcripts,
  onStart,
  onStop,
  onToggleMute,
  onSendText,
  onClear,
}: VoiceStudioProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendText(draft);
    setDraft("");
  };

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  const statusText =
    status === "connecting"
      ? activeLang.ui.connecting
      : status === "connected"
      ? isSpeaking
        ? activeLang.ui.speaking
        : activeLang.ui.listening
      : activeLang.ui.idleStatus;

  const ringScale = isConnected ? 1 + Math.min(0.28, audioLevel * 0.38) : 1;
  const outerRingScale = isConnected ? 1 + Math.min(0.45, audioLevel * 0.55) : 1;

  return (
    <section
      aria-label={activeLang.ui.subtitle}
      className="flex h-full flex-col justify-between rounded-2xl border border-[#EAD9D5] bg-[#FFFDFC] p-6 sm:p-8"
    >
      {/* Top Bar of Studio */}
      <div className="flex items-center justify-between gap-4 border-b border-[#F2E5E2] pb-5">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#8C777D]">
            {activeLang.ui.subtitle}
          </p>
          <p className="mt-1 text-sm font-medium text-[#24191C]">
            {statusText}
            <span className="mx-2 text-[#C8B2B7]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#B83353]">{activeLang.nativeLabel}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {transcripts.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              title="Effacer la transcription"
              aria-label="Effacer la transcription"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAD9D5] text-[#5C4B50] transition-colors hover:bg-[#F7ECE9] hover:text-[#24191C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {isConnected && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? activeLang.ui.unmuteMic : activeLang.ui.muteMic}
              title={isMuted ? activeLang.ui.unmuteMic : activeLang.ui.muteMic}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353] ${
                isMuted
                  ? "border-[#B83353]/40 bg-[#FDF0F3] text-[#B83353]"
                  : "border-[#EAD9D5] bg-[#FCF7F5] text-[#24191C] hover:bg-[#F7ECE9]"
              }`}
            >
              {isMuted ? (
                <MicOff className="h-4 w-4 shrink-0" />
              ) : (
                <Mic className="h-4 w-4 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {isMuted ? activeLang.ui.unmuteMic : activeLang.ui.muteMic}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Organic Reactive Voice Core */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#F7ECE9] transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${outerRingScale})`,
              opacity: isConnected ? 0.85 : 0.45,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-4 rounded-full border border-[#E5C5CC] bg-[#FCF4F2] transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${ringScale})`,
            }}
          />
          <button
            type="button"
            onClick={isConnected ? onStop : onStart}
            disabled={isConnecting}
            aria-label={isConnected ? activeLang.ui.stopCall : activeLang.ui.startCall}
            className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83353] disabled:opacity-60 ${
              isConnected
                ? "bg-[#24191C] text-[#FFFDFC] hover:bg-[#3A2A2F]"
                : "bg-[#B83353] text-[#FFFDFC] hover:bg-[#9E2744]"
            }`}
          >
            {isConnected ? (
              <PhoneOff className="h-6 w-6" />
            ) : (
              <Phone className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Minimalist Audio Harmonic Bars */}
        <div
          aria-hidden="true"
          className="mt-4 flex h-6 items-center justify-center gap-1.5"
        >
          {[0.35, 0.7, 1, 0.85, 0.5, 0.9, 0.45].map((weight, idx) => {
            const activeScale = isConnected
              ? 0.25 + Math.min(0.75, audioLevel * weight * 1.45)
              : 0.2;
            return (
              <span
                key={idx}
                className="h-5 w-0.5 origin-center rounded-full bg-[#B83353] transition-transform duration-100"
                style={{
                  transform: `scaleY(${activeScale})`,
                  opacity: isConnected ? 0.85 : 0.25,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#E3B8C1] bg-[#FDF1F3] px-4 py-3 text-xs text-[#8D1F3B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Transcript / Prompt Suggestions */}
      <div
        ref={scrollRef}
        className="mb-5 h-44 overflow-y-auto border-t border-b border-[#F2E5E2] py-4 pr-1"
      >
        {transcripts.length === 0 ? (
          <div className="flex h-full flex-col justify-between gap-3">
            <p className="text-xs leading-relaxed text-[#8C777D]">
              {activeLang.ui.emptyTranscript}
            </p>
            <div className="flex flex-col gap-1.5">
              {activeLang.sampleQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => onSendText(question)}
                  className="text-left text-xs text-[#5C4B50] transition-colors hover:text-[#B83353] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353]"
                >
                  “{question}”
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {transcripts.map((entry) => (
              <div key={entry.id} className="text-sm leading-relaxed">
                <span className="mr-2 text-xs font-medium text-[#B83353]">
                  {entry.role === "user" ? "Vous" : "Assistante"}
                </span>
                <span className="text-[#24191C]">{entry.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Text Fallback Composer */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={activeLang.ui.textPlaceholder}
          aria-label={activeLang.ui.textPlaceholder}
          className="h-11 flex-1 rounded-xl border border-[#EAD9D5] bg-[#FCF7F5] px-4 text-sm text-[#24191C] placeholder:text-[#9D898E] focus:border-[#B83353] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isConnecting}
          aria-label={activeLang.ui.sendButton}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#24191C] px-4 text-xs font-medium text-[#FFFDFC] transition-colors hover:bg-[#3A2A2F] disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353]"
        >
          <Send className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{activeLang.ui.sendButton}</span>
        </button>
      </form>
    </section>
  );
}
