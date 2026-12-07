export type LanguageCode = "fr" | "en" | "es" | "cr";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  greetingPrompt: string;
  sampleQuestions: string[];
  ui: {
    subtitle: string;
    heroRole: string;
    heroLead: string;
    startCall: string;
    stopCall: string;
    connecting: string;
    listening: string;
    speaking: string;
    idleStatus: string;
    muteMic: string;
    unmuteMic: string;
    downloadCv: string;
    textPlaceholder: string;
    sendButton: string;
    emptyTranscript: string;
    navAssistant: string;
    navExperience: string;
    navEducation: string;
    navContact: string;
    experienceTitle: string;
    educationTitle: string;
    skillsTitle: string;
    contactTitle: string;
    seekingLabel: string;
  };
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: "fr",
    label: "Français",
    nativeLabel: "Français",
    greetingPrompt:
      "Salue brièvement le visiteur en français avec une voix professionnelle et chaleureuse, présente-toi comme l'assistante vocale de Maélys Dinna, et propose-lui de répondre à ses questions sur son parcours.",
    sampleQuestions: [
      "Quel est le poste actuel de Maélys chez ARISTID ?",
      "Parle-moi de son expérience à Dublin chez Oxfam.",
      "Quels outils CRM et bureautiques maîtrise-t-elle ?",
    ],
    ui: {
      subtitle: "Assistante vocale personnelle",
      heroRole: "Master Business Engineering · Sales Operations",
      heroLead:
        "Étudiante en Master à l'ESCE La Défense et alternante Sales Operations Assistant chez ARISTID Retail Technology, Maélys optimise les processus commerciaux et accompagne la performance des ventes.",
      startCall: "Parler à l'assistante",
      stopCall: "Terminer l'échange",
      connecting: "Connexion à la voix…",
      listening: "À l'écoute",
      speaking: "Réponse en cours",
      idleStatus: "Prête à échanger",
      muteMic: "Couper le micro",
      unmuteMic: "Activer le micro",
      downloadCv: "Consulter le CV (PDF)",
      textPlaceholder: "Poser une question par écrit…",
      sendButton: "Envoyer",
      emptyTranscript:
        "Démarrez une conversation vocale en direct ou cliquez sur une suggestion ci-dessous.",
      navAssistant: "Assistante",
      navExperience: "Parcours",
      navEducation: "Formation",
      navContact: "Contact",
      experienceTitle: "Expériences professionnelles",
      educationTitle: "Formation académique",
      skillsTitle: "Compétences & Atouts",
      contactTitle: "Entrer en relation",
      seekingLabel: "À la recherche d'une opportunité long terme (CDI)",
    },
  },
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    greetingPrompt:
      "Briefly greet the visitor in English with a warm, professional feminine tone, introduce yourself as Maélys Dinna's voice assistant, and invite questions about her background.",
    sampleQuestions: [
      "What does Maélys do as a Sales Operations Assistant?",
      "Tell me about her Master's at ESCE Business School.",
      "What did she accomplish at Mobilize Financial Services?",
    ],
    ui: {
      subtitle: "Personal Voice Assistant",
      heroRole: "Master's in Business Engineering · Sales Operations",
      heroLead:
        "Master's student at ESCE International Business School (La Défense) and work-study Sales Operations Assistant at ARISTID Retail Technology, specialising in sales process optimisation, CRM tracking, and commercial proposals.",
      startCall: "Speak with Assistant",
      stopCall: "End Conversation",
      connecting: "Connecting voice…",
      listening: "Listening",
      speaking: "Speaking",
      idleStatus: "Ready to converse",
      muteMic: "Mute mic",
      unmuteMic: "Unmute mic",
      downloadCv: "View Resume (PDF)",
      textPlaceholder: "Type a question instead…",
      sendButton: "Send",
      emptyTranscript:
        "Start a real-time voice conversation or select a prompt below.",
      navAssistant: "Assistant",
      navExperience: "Experience",
      navEducation: "Education",
      navContact: "Contact",
      experienceTitle: "Professional Experience",
      educationTitle: "Education",
      skillsTitle: "Skills & Strengths",
      contactTitle: "Get in Touch",
      seekingLabel: "Seeking long-term employment",
    },
  },
  {
    code: "es",
    label: "Español",
    nativeLabel: "Español",
    greetingPrompt:
      "Saluda brevemente al visitante en español con una voz femenina profesional y cálida, preséntate como la asistente de voz de Maélys Dinna e invítale a preguntar sobre su trayectoria.",
    sampleQuestions: [
      "¿Cuál es la experiencia actual de Maélys en ARISTID?",
      "Háblame de su paso por Mobilize Financial Services.",
      "¿Qué formación académica está cursando?",
    ],
    ui: {
      subtitle: "Asistente de voz personal",
      heroRole: "Máster en Ingeniería de Negocios · Sales Operations",
      heroLead:
        "Estudiante de Máster en ESCE International Business School (La Défense) y asistente de operaciones comerciales en ARISTID Retail Technology, enfocada en optimizar procesos de venta, análisis CRM y licitaciones.",
      startCall: "Hablar con la asistente",
      stopCall: "Finalizar llamada",
      connecting: "Conectando voz…",
      listening: "Escuchando",
      speaking: "Respondiendo",
      idleStatus: "Lista para conversar",
      muteMic: "Silenciar",
      unmuteMic: "Activar micro",
      downloadCv: "Ver CV (PDF)",
      textPlaceholder: "Escribir una pregunta…",
      sendButton: "Enviar",
      emptyTranscript:
        "Inicia una conversación de voz en tiempo real o elige una sugerencia.",
      navAssistant: "Asistente",
      navExperience: "Experiencia",
      navEducation: "Formación",
      navContact: "Contacto",
      experienceTitle: "Experiencia profesional",
      educationTitle: "Formación académica",
      skillsTitle: "Competencias y perfil",
      contactTitle: "Contacto directo",
      seekingLabel: "En búsqueda de empleo a largo plazo",
    },
  },
  {
    code: "cr",
    label: "Créole",
    nativeLabel: "Kréyòl",
    greetingPrompt:
      "Bonjou, salye vizitè-a an kréyòl avèk an vwa fanm ki pwofesyonèl épi chalè, prézanté kò-w kon asistant vokal Maélys Dinna, épi mandé-y sa i vlé savé asi pakou-y.",
    sampleQuestions: [
      "Ki travay Maélys ka fè atchwèlman adan ARISTID ?",
      "Palé-mwen di sé léksperyans li adan Mobilize Financial Services.",
      "Ki diplòm li ka préparé atchwèlman ?",
    ],
    ui: {
      subtitle: "Asistant vokal pèsonèl",
      heroRole: "Mastè Business Engineering · Sales Operations",
      heroLead:
        "Étidyant an Mastè adan ESCE International Business School (La Défense) épi altènant Sales Operations Assistant adan ARISTID Retail Technology, Maélys ka édé optimizé sé pwosésis komèsyal la.",
      startCall: "Palé épi asistant-la",
      stopCall: "Fini kozé-a",
      connecting: "Ka konèkté vwa-a…",
      listening: "Ka kouté",
      speaking: "Ka réponn",
      idleStatus: "Prè pou palé",
      muteMic: "Fèmen mikwo",
      unmuteMic: "Wouvè mikwo",
      downloadCv: "Gadé CV-a (PDF)",
      textPlaceholder: "Ékri an késyon…",
      sendButton: "Voyé",
      emptyTranscript:
        "Koumansé palé dirèkteman oben chwazi an késyon anba-a.",
      navAssistant: "Asistant",
      navExperience: "Pakou",
      navEducation: "Fòmasyon",
      navContact: "Kontak",
      experienceTitle: "Lèksperyans pwofesyonèl",
      educationTitle: "Fòmasyon épi diplòm",
      skillsTitle: "Konpétans épi kalité",
      contactTitle: "Pran kontak",
      seekingLabel: "Ka chèché an travay long diré",
    },
  },
];

export const MAELYS_CV = {
  fullName: "Maélys Dinna",
  headline: "Seeking long-term employment",
  email: "maelysdinna@yahoo.com",
  phone: "+33 7 82 84 77 49",
  location: "Gretz-Armainvilliers · Île-de-France",
  mobility: "Permis B · Véhicule personnel",
  linkedin: "@Maélys Dinna",
  pdfUrl: "/assets/aistudio/CV_Maelys_DINNA_EN_2f3d0b8a.pdf",
  experiences: [
    {
      role: "Sales Operations Assistant",
      contract: "Apprenticeship",
      company: "ARISTID Retail Technology",
      location: "Clichy",
      period: "Sept. 2025 – Sept. 2027",
      highlights: [
        "Day-to-day support of sales effectiveness & CRM tracking",
        "Active participation in tenders and commercial proposals",
        "Monitoring of performance indicators (KPIs)",
        "Continuous improvement of methods and tools",
        "Sales prospecting",
      ],
    },
    {
      role: "Assistant Manager / Coordinator",
      contract: "Apprenticeship",
      company: "Mobilize Financial Services",
      location: "Noisy-le-Grand, France",
      period: "Sept. 2024 – Sept. 2025",
      highlights: [
        "Activity management through reporting",
        "Participation in testing and rollout of new tools",
        "Support for account managers on Key Accounts & Public Sector portfolios",
        "Follow-up of insurance claims older than 3 months",
        "Support for the eco-bonus team in processing applications",
      ],
    },
    {
      role: "Assistant Manager",
      contract: "Internship",
      company: "Oxfam",
      location: "Dublin, Ireland",
      period: "Jan. 2024 – June 2024",
      highlights: [
        "Visual merchandising of the sales floor",
        "Pricing, labelling and stock handling",
        "Receiving donations; welcoming and interacting with customers",
        "Handling customer requests and cash register management",
      ],
    },
    {
      role: "Sales Advisor",
      contract: "Apprenticeship",
      company: "Mobilize Financial Services",
      location: "Noisy-le-Grand, France",
      period: "Sept. 2021 – Aug. 2023",
      highlights: [
        "Pricing management and contract entry",
        "Checking compliance of procedures and dealer network documents",
        "Managing sending and signing of customer lease agreements",
        "Settlement of contracts with delivering dealerships",
      ],
    },
    {
      role: "Multi-skilled Team Member",
      contract: "Permanent (CDI)",
      company: "Burger King",
      location: "Pontault-Combault",
      period: "Apr. 2022 – Dec. 2022",
      highlights: [
        "Customer service and order taking",
        "Counter service and cash handling",
      ],
    },
  ],
  education: [
    {
      degree: "Master's in Business Engineering",
      institution: "ESCE International Business School",
      location: "Courbevoie (La Défense)",
      period: "2025 – 2027",
    },
    {
      degree: "Bachelor's Degree in Sales Development Management",
      institution: "CFA Descartes",
      location: "Champs-sur-Marne",
      period: "2024 – 2025",
    },
    {
      degree: "Erasmus+ Programme",
      institution: "CFA Descartes",
      location: "Champs-sur-Marne & Dublin",
      period: "2023 – 2024",
    },
    {
      degree: "BTS in Negotiation & Digitalisation of Customer Relations",
      institution: "CFA Descartes",
      location: "Champs-sur-Marne",
      period: "2021 – 2023 · Passed",
    },
  ],
  itSkills: ["Word", "Excel", "PowerPoint", "SAP", "WordPress", "PrestaShop"],
  softSkills: [
    "Hard-working & sociable",
    "Organised & rigorous",
    "Autonomous & warm",
    "Adaptable & creative",
    "Proactive & responsive",
  ],
  cvLanguages: ["French (Native)", "Spanish (School level)", "English (Dublin internship)"],
  interests: ["Travel", "Reading", "Music", "Dance", "Weight training"],
};
