import { ArrowUpRight, FileText, Mail, MapPin, Phone } from "lucide-react";
import { MAELYS_CV, type LanguageOption } from "../data/maelysProfile";

interface CvSectionsProps {
  activeLang: LanguageOption;
}

export function CvSections({ activeLang }: CvSectionsProps) {
  return (
    <>
      {/* Professional Experience */}
      <section id="parcours" className="mx-auto max-w-[1200px] px-6 py-20 sm:px-10">
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[#EAD9D5] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#B83353]">01. Parcours</p>
            <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#24191C] sm:text-4xl text-balance">
              {activeLang.ui.experienceTitle}
            </h2>
          </div>
          <a
            href={MAELYS_CV.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5C4B50] transition-colors hover:text-[#B83353] whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4" />
            <span>{activeLang.ui.downloadCv}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="divide-y divide-[#EAD9D5]">
          {MAELYS_CV.experiences.map((exp) => (
            <article
              key={`${exp.company}-${exp.period}`}
              className="grid gap-6 py-8 md:grid-cols-12 md:gap-10"
            >
              <div className="md:col-span-4">
                <p className="tabular-nums text-xs font-medium text-[#8C777D]">
                  {exp.period}
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-medium text-[#24191C]">
                  {exp.role}
                </h3>
                <p className="mt-1 text-sm text-[#5C4B50]">
                  {exp.company}
                  <span className="mx-2 text-[#C8B2B7]" aria-hidden="true">
                    ·
                  </span>
                  {exp.location}
                  <span className="mx-2 text-[#C8B2B7]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#8C777D]">{exp.contract}</span>
                </p>
              </div>

              <ul className="space-y-2 text-[15px] leading-relaxed text-[#4A3B3F] md:col-span-8">
                {exp.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#B83353]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Education */}
      <section
        id="formation"
        className="border-y border-[#EAD9D5] bg-[#F7ECE9]/65 py-20"
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
          <div className="mb-12">
            <p className="text-xs font-medium text-[#B83353]">02. Académique</p>
            <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#24191C] sm:text-4xl text-balance">
              {activeLang.ui.educationTitle}
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {MAELYS_CV.education.map((edu) => (
              <div
                key={`${edu.degree}-${edu.period}`}
                className="border-t border-[#DFC9C4] pt-6"
              >
                <p className="tabular-nums text-xs font-medium text-[#8C777D]">
                  {edu.period}
                </p>
                <h3 className="font-display mt-2 text-2xl font-medium text-[#24191C]">
                  {edu.degree}
                </h3>
                <p className="mt-1.5 text-sm text-[#5C4B50]">
                  {edu.institution}
                  <span className="mx-2 text-[#C8B2B7]" aria-hidden="true">
                    ·
                  </span>
                  {edu.location}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skills & Atouts */}
      <section id="competences" className="mx-auto max-w-[1200px] px-6 py-20 sm:px-10">
        <div className="mb-12">
          <p className="text-xs font-medium text-[#B83353]">03. Profil</p>
          <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#24191C] sm:text-4xl text-balance">
            {activeLang.ui.skillsTitle}
          </h2>
        </div>

        <div className="grid gap-10 border-t border-[#EAD9D5] pt-8 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-medium tracking-wide text-[#8C777D]">
              Outils &amp; CRM
            </h3>
            <p className="mt-4 text-[15px] leading-loose text-[#24191C]">
              {MAELYS_CV.itSkills.join(" · ")}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium tracking-wide text-[#8C777D]">
              Savoir-être
            </h3>
            <p className="mt-4 text-[15px] leading-loose text-[#24191C]">
              {MAELYS_CV.softSkills.join(" · ")}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium tracking-wide text-[#8C777D]">
              Langues &amp; Intérêts
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-[#24191C]">
              {MAELYS_CV.cvLanguages.join(" · ")}
            </p>
            <p className="mt-3 text-sm text-[#5C4B50]">
              {MAELYS_CV.interests.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="border-t border-[#EAD9D5] bg-[#FFFDFC] py-20"
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
          <div className="grid items-end gap-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="text-xs font-medium text-[#B83353]">
                {activeLang.ui.seekingLabel}
              </p>
              <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#24191C] sm:text-4xl text-balance">
                {activeLang.ui.contactTitle}
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5C4B50]">
                {MAELYS_CV.location} · {MAELYS_CV.mobility}
              </p>
            </div>

            <div className="grid gap-4 text-sm text-[#24191C] sm:grid-cols-2 md:col-span-6">
              <a
                href={`mailto:${MAELYS_CV.email}`}
                className="flex items-center gap-3 border-b border-[#EAD9D5] pb-3 transition-colors hover:border-[#B83353] hover:text-[#B83353]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#B83353]" />
                <span className="truncate">{MAELYS_CV.email}</span>
              </a>

              <a
                href="tel:+33782847749"
                className="tabular-nums flex items-center gap-3 border-b border-[#EAD9D5] pb-3 transition-colors hover:border-[#B83353] hover:text-[#B83353]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#B83353]" />
                <span>{MAELYS_CV.phone}</span>
              </a>

              <div className="flex items-center gap-3 border-b border-[#EAD9D5] pb-3 text-[#5C4B50]">
                <MapPin className="h-4 w-4 shrink-0 text-[#B83353]" />
                <span>Gretz-Armainvilliers, France</span>
              </div>

              <a
                href={MAELYS_CV.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 border-b border-[#EAD9D5] pb-3 font-medium transition-colors hover:border-[#B83353] hover:text-[#B83353]"
              >
                <span>LinkedIn {MAELYS_CV.linkedin} · CV PDF</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
