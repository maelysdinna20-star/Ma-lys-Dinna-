import { useState } from "react";
import { ArrowUpRight, Phone } from "lucide-react";
import { LANGUAGES, MAELYS_CV, type LanguageCode } from "./data/maelysProfile";
import { useLiveVoice } from "./hooks/useLiveVoice";
import { VoiceStudio } from "./components/VoiceStudio";
import { CvSections } from "./components/CvSections";

export default function App() {
  const [selectedLang, setSelectedLang] = useState<LanguageCode>("fr");
  const activeLang =
    LANGUAGES.find((item) => item.code === selectedLang) ?? LANGUAGES[0];

  const {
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
  } = useLiveVoice(selectedLang);

  const handleHeaderAction = () => {
    const el = document.getElementById("assistante");
    el?.scrollIntoView({ behavior: "smooth" });
    if (status === "idle" || status === "error") {
      startSession();
    }
  };

  return (
    <div className="min-h-screen text-[#24191C]">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#EAD9D5]/80 bg-[#FCF7F5]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 sm:px-10">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#assistante"
            className="font-display text-2xl font-medium tracking-tight text-[#24191C] whitespace-nowrap shrink-0"
          >
            Maélys Dinna
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-7 text-sm font-medium text-[#5C4B50] md:flex"
          >
            <a
              href="#assistante"
              className="transition-colors hover:text-[#24191C] whitespace-nowrap shrink-0"
            >
              {activeLang.ui.navAssistant}
            </a>
            <a
              href="#parcours"
              className="transition-colors hover:text-[#24191C] whitespace-nowrap shrink-0"
            >
              {activeLang.ui.navExperience}
            </a>
            <a
              href="#formation"
              className="transition-colors hover:text-[#24191C] whitespace-nowrap shrink-0"
            >
              {activeLang.ui.navEducation}
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-[#24191C] whitespace-nowrap shrink-0"
            >
              {activeLang.ui.navContact}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderAction}
              className="inline-flex items-center gap-2 rounded-lg bg-[#24191C] px-4 py-2 text-xs font-medium text-[#FFFDFC] transition-colors hover:bg-[#3A2A2F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{activeLang.ui.startCall}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section
          id="assistante"
          className="mx-auto max-w-[1200px] px-6 pb-14 pt-12 sm:px-10 lg:pt-16"
        >
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Identity & Multilingual Switcher */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#B83353]">
                  {activeLang.ui.heroRole}
                </p>

                <h1 className="font-display mt-4 text-4xl font-medium leading-[1.08] tracking-tight text-[#24191C] sm:text-5xl lg:text-[3.5rem] text-balance">
                  Maélys Dinna
                </h1>

                <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-[#4A3B3F]">
                  {activeLang.ui.heroLead}
                </p>

                {/* Interactive Language Selector */}
                <div className="mt-8">
                  <p className="mb-2.5 text-xs font-medium text-[#8C777D]">
                    Langue de conversation · 6 langues parlées couramment
                  </p>
                  <div
                    role="group"
                    aria-label="Sélectionner la langue de l'assistante"
                    className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#EAD9D5] bg-[#F7ECE9] p-1.5"
                  >
                    {LANGUAGES.map((lang) => {
                      const active = lang.code === selectedLang;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => setSelectedLang(lang.code)}
                          aria-pressed={active}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353] ${
                            active
                              ? "bg-[#FFFDFC] text-[#B83353] shadow-xs"
                              : "text-[#5C4B50] hover:text-[#24191C]"
                          }`}
                        >
                          {lang.nativeLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Primary CTA + Secondary Link */}
              <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#EAD9D5] pt-8">
                <button
                  type="button"
                  onClick={status === "connected" ? stopSession : () => startSession()}
                  disabled={status === "connecting"}
                  className={`inline-flex h-12 items-center gap-2.5 rounded-xl px-6 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83353] disabled:opacity-60 ${
                    status === "connected"
                      ? "bg-[#24191C] text-[#FFFDFC] hover:bg-[#3A2A2F]"
                      : "bg-[#B83353] text-[#FFFDFC] hover:bg-[#9E2744]"
                  }`}
                >
                  <Phone className="h-4 w-4" />
                  <span>
                    {status === "connected"
                      ? activeLang.ui.stopCall
                      : activeLang.ui.startCall}
                  </span>
                </button>

                <a
                  href={MAELYS_CV.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C4B50] transition-colors hover:text-[#24191C] whitespace-nowrap shrink-0"
                >
                  <span>{activeLang.ui.downloadCv}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right Column: Live Voice Assistant Studio */}
            <div className="lg:col-span-6">
              <VoiceStudio
                activeLang={activeLang}
                status={status}
                isMuted={isMuted}
                isSpeaking={isSpeaking}
                audioLevel={audioLevel}
                errorMessage={errorMessage}
                transcripts={transcripts}
                onStart={() => startSession()}
                onStop={stopSession}
                onToggleMute={toggleMute}
                onSendText={sendTextMessage}
                onClear={clearTranscripts}
              />
            </div>
          </div>

          {/* 4-Column Key Summary Strip Below Hero Split */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-y border-[#EAD9D5] py-6 md:grid-cols-4">
            <div>
              <p className="tabular-nums font-display text-2xl font-medium text-[#24191C]">
                4+ ans
              </p>
              <p className="mt-1 text-xs text-[#8C777D]">
                Alternance &amp; stage international
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-medium text-[#24191C]">
                ESCE La Défense
              </p>
              <p className="mt-1 text-xs text-[#8C777D]">
                Master Business Engineering
              </p>
            </div>
            <div>
              <p className="tabular-nums font-display text-2xl font-medium text-[#24191C]">
                6 langues
              </p>
              <p className="mt-1 text-xs text-[#8C777D]">
                FR · EN · ES · PT · CR · KO
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-medium text-[#24191C]">
                ARISTID Retail
              </p>
              <p className="mt-1 text-xs text-[#8C777D]">
                Sales Operations Assistant
              </p>
            </div>
          </div>
        </section>

        <CvSections activeLang={activeLang} />
      </main>

      <footer className="border-t border-[#EAD9D5] bg-[#FCF7F5] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#8C777D] sm:flex-row sm:items-center sm:px-10">
          <p>Maélys Dinna · Gretz-Armainvilliers, Île-de-France</p>
          <p>{MAELYS_CV.email} · {MAELYS_CV.phone}</p>
        </div>
      </footer>
    </div>
  );
}
