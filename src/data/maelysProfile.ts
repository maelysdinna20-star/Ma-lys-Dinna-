export type LanguageCode = "fr" | "en" | "es" | "pt" | "cr" | "ko";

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
    code: "pt",
    label: "Português",
    nativeLabel: "Português",
    greetingPrompt:
      "Cumprimente brevemente o visitante em português com uma voz feminina profissional e acolhedora, apresente-se como a assistente de voz de Maélys Dinna e convide-o a perguntar sobre a sua trajetória.",
    sampleQuestions: [
      "Qual é o cargo atual da Maélys na ARISTID?",
      "Conte-me sobre o estágio dela em Dublin na Oxfam.",
      "Quais ferramentas e competências ela domina?",
    ],
    ui: {
      subtitle: "Assistente de voz pessoal",
      heroRole: "Mestrado em Business Engineering · Sales Operations",
      heroLead:
        "Estudante de Mestrado na ESCE International Business School (La Défense) e assistente de operações comerciais na ARISTID Retail Technology, dedicada à otimização de vendas, análise de KPIs e propostas comerciais.",
      startCall: "Falar com a assistente",
      stopCall: "Encerrar conversa",
      connecting: "A ligar voz…",
      listening: "A ouvir",
      speaking: "A responder",
      idleStatus: "Pronta para conversar",
      muteMic: "Silenciar",
      unmuteMic: "Ativar microfone",
      downloadCv: "Ver Currículo (PDF)",
      textPlaceholder: "Escrever uma pergunta…",
      sendButton: "Enviar",
      emptyTranscript:
        "Inicie uma conversa de voz em tempo real ou selecione uma pergunta abaixo.",
      navAssistant: "Assistente",
      navExperience: "Experiência",
      navEducation: "Formação",
      navContact: "Contato",
      experienceTitle: "Experiência profissional",
      educationTitle: "Formação académica",
      skillsTitle: "Competências e Perfil",
      contactTitle: "Entrar em contato",
      seekingLabel: "À procura de emprego a longo prazo",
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
  {
    code: "ko",
    label: "Coréen",
    nativeLabel: "한국어",
    greetingPrompt:
      "전문적이고 따뜻한 여성의 목소리로 방문객에게 한국어로 짧게 인사하고, Maélys Dinna의 음성 비서임을 소개한 뒤 그녀의 경력에 대해 질문해 보라고 안내하세요.",
    sampleQuestions: [
      "Maélys가 ARISTID에서 맡고 있는 주요 업무는 무엇인가요?",
      "Mobilize Financial Services에서의 경력을 알려주세요.",
      "그녀의 학력과 보유 기술이 궁금합니다.",
    ],
    ui: {
      subtitle: "전담 음성 비서",
      heroRole: "비즈니스 엔지니어링 석사 · 세일즈 오퍼레이션",
      heroLead:
        "ESCE 국제경영대학원(라데팡스 캠퍼스) 비즈니스 엔지니어링 석사 과정 재학 중이며, ARISTID Retail Technology에서 세일즈 오퍼레이션 어시스턴트로 근무하며 영업 프로세스 최적화 및 CRM 분석을 담당하고 있습니다.",
      startCall: "음성 비서와 대화하기",
      stopCall: "대화 종료",
      connecting: "음성 연결 중…",
      listening: "듣고 있습니다",
      speaking: "답변 중",
      idleStatus: "대화 준비 완료",
      muteMic: "마이크 끄기",
      unmuteMic: "마이크 켜기",
      downloadCv: "이력서 보기 (PDF)",
      textPlaceholder: "질문을 입력하세요…",
      sendButton: "전송",
      emptyTranscript:
        "실시간 음성 대화를 시작하거나 아래 추천 질문을 선택해 보세요.",
      navAssistant: "음성 비서",
      navExperience: "경력",
      navEducation: "학력",
      navContact: "연락처",
      experienceTitle: "주요 경력",
      educationTitle: "학력 사항",
      skillsTitle: "역량 및 강점",
      contactTitle: "연락하기",
      seekingLabel: "정규직 장기 채용 희망",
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
