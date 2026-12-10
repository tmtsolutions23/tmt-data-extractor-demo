// Shared configuration for the client-intake demo: one entry per industry.
// Used by the page (mock client site + chat widget) and by /api/chat (system prompt + tools).
// Every business below is fictional.

export type FieldDef = {
  key: string;
  label: string;
  required: boolean;
  /** Allowed values, if the field is a fixed choice. */
  options?: string[];
  /** Extra guidance for the model about this field. */
  hint?: string;
};

export type ServiceIcon =
  | "scale"
  | "users"
  | "shield"
  | "file"
  | "heart"
  | "calendar"
  | "baby"
  | "home"
  | "key"
  | "trending"
  | "calculator"
  | "receipt"
  | "briefcase"
  | "stethoscope";

export type SiteContent = {
  domain: string;
  logoMark: string;
  logoText: string;
  logoSub: string;
  nav: string[];
  phone: string;
  navCta: string;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  subhead: string;
  primaryCta: string;
  secondaryCta: string;
  stats: { value: string; label: string }[];
  services: { icon: ServiceIcon; title: string; body: string }[];
  art: "law" | "medical" | "realestate" | "cpa";
  artCards: { title: string; body: string }[];
  serif: boolean;
  colors: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    primary: string;
    primaryInk: string;
    accent: string;
    heroFrom: string;
    heroTo: string;
    line: string;
  };
};

export type VerticalConfig = {
  id: string;
  label: string;
  cardTitle: string;
  cardBody: string;
  firmName: string;
  firmDescription: string;
  botName: string;
  greeting: string;
  teaser: string;
  /** What the bot tells the visitor happens after the intake is submitted. */
  handoff: string;
  /** Industry-specific conversation rules for the system prompt. */
  rules: string[];
  schema: FieldDef[];
  site: SiteContent;
};

const CONTACT_FIELDS: FieldDef[] = [
  { key: "fullName", label: "Full name", required: true },
  {
    key: "phone",
    label: "Phone",
    required: true,
    hint: "Format US numbers as (555) 123-4567.",
  },
  { key: "email", label: "Email", required: true },
];

export const VERTICALS: Record<string, VerticalConfig> = {
  law: {
    id: "law",
    label: "Law firm",
    cardTitle: "Halden & Pierce",
    cardBody: "Personal injury & family law. Case screening, conflict check and urgency triage.",
    firmName: "Halden & Pierce",
    firmDescription: "personal injury and family law firm",
    botName: "Ava",
    greeting:
      "Hi, I'm Ava with Halden & Pierce. I can get your free case review started in about two minutes. What's your name?",
    teaser: "Injured or need legal help? Chat with us",
    handoff:
      "an attorney from the right practice group will call them within one business day for a free case review",
    rules: [
      "Never give legal advice or predict case outcomes; say an attorney will review the details.",
      "If they mention an insurer asking for a statement, gently suggest waiting until they've spoken with an attorney.",
      "Ask for the other party's name (person, company or insurer) so the firm can run a conflict check.",
    ],
    schema: [
      CONTACT_FIELDS[0],
      {
        key: "caseType",
        label: "Case type",
        required: true,
        options: [
          "Personal Injury",
          "Auto Accident",
          "Family Law",
          "Divorce & Custody",
          "Employment",
          "Estate Planning",
          "Other",
        ],
      },
      {
        key: "incidentDate",
        label: "Date of incident",
        required: false,
        hint: "Format as Month D, YYYY. Skip if not applicable.",
      },
      {
        key: "description",
        label: "What happened",
        required: true,
        hint: "A concise 1–2 sentence summary in third person, updated as you learn more.",
      },
      {
        key: "opposingParty",
        label: "Other party (conflict check)",
        required: false,
      },
      { key: "priorAttorney", label: "Prior attorney", required: false },
      {
        key: "urgency",
        label: "Urgency",
        required: true,
        options: ["Low", "Medium", "High", "Urgent"],
        hint: "Infer this yourself from deadlines, injuries and pressure from other parties; don't ask.",
      },
      CONTACT_FIELDS[1],
      CONTACT_FIELDS[2],
      {
        key: "preferredContact",
        label: "Preferred contact",
        required: true,
        hint: "Phone, Text or Email, plus any time preference.",
      },
      { key: "referralSource", label: "Referral source", required: false },
    ],
    site: {
      domain: "haldenpierce-law.example",
      logoMark: "H&P",
      logoText: "Halden & Pierce",
      logoSub: "Attorneys at Law",
      nav: ["Practice Areas", "Results", "Our Team", "Reviews"],
      phone: "(617) 555-0100",
      navCta: "Free Case Review",
      eyebrow: "Personal injury · Family law",
      headline: "Hurt in an accident?",
      headlineAccent: "We fight for you.",
      subhead:
        "Over $180M recovered for clients across Massachusetts. No fee unless we win, and you'll speak with an attorney, not a call center.",
      primaryCta: "Start my free review",
      secondaryCta: "See case results",
      stats: [
        { value: "$180M+", label: "Recovered for clients" },
        { value: "4.9★", label: "From 320 reviews" },
        { value: "24 hr", label: "Attorney callback" },
      ],
      services: [
        { icon: "shield", title: "Auto & truck accidents", body: "Insurance negotiation, medical bills and lost wages." },
        { icon: "users", title: "Divorce & custody", body: "Clear guidance through the hardest family decisions." },
        { icon: "briefcase", title: "Workplace injury", body: "Workers' comp claims and third-party liability." },
      ],
      art: "law",
      artCards: [
        { title: "No fee unless we win", body: "Free, confidential case review" },
        { title: "Recent result", body: "$1.2M settlement · rear-end collision" },
      ],
      serif: true,
      colors: {
        bg: "#f7f4ee",
        surface: "#ffffff",
        ink: "#1c1a17",
        muted: "#6b645a",
        primary: "#7a1f2b",
        primaryInk: "#ffffff",
        accent: "#b08d57",
        heroFrom: "#1f2433",
        heroTo: "#5b1a24",
        line: "#e6dfd2",
      },
    },
  },

  medical: {
    id: "medical",
    label: "Medical practice",
    cardTitle: "Willow Creek Family Medicine",
    cardBody: "New-patient registration with insurance, medications, allergies and booking preference.",
    firmName: "Willow Creek Family Medicine",
    firmDescription: "family medicine practice",
    botName: "Maya",
    greeting:
      "Hi, I'm Maya, Willow Creek's virtual front desk. I can register you as a new patient and find you an appointment. What's your full name?",
    teaser: "New patient? Book in 2 minutes",
    handoff:
      "the front desk will text them to confirm an appointment time, and they should bring their insurance card and a photo ID",
    rules: [
      "Never diagnose or give medical advice; say the provider will go over their concerns at the visit.",
      "If they describe an emergency (chest pain, trouble breathing, stroke signs, thoughts of self-harm), tell them to call 911 or go to the nearest ER right away.",
      "Mention once, briefly, that their information is kept confidential.",
      "If they have no insurance, record insuranceProvider as \"Self-pay\". If they take no medications, record \"None reported\". If no allergies, record \"No known allergies\".",
    ],
    schema: [
      CONTACT_FIELDS[0],
      { key: "dateOfBirth", label: "Date of birth", required: true, hint: "Format as Month D, YYYY." },
      { key: "reasonForVisit", label: "Reason for visit", required: true },
      { key: "symptomDuration", label: "How long", required: false },
      { key: "currentMedications", label: "Current medications", required: true },
      { key: "allergies", label: "Allergies", required: true },
      { key: "insuranceProvider", label: "Insurance", required: true },
      { key: "memberId", label: "Member ID", required: false },
      CONTACT_FIELDS[1],
      CONTACT_FIELDS[2],
      { key: "preferredAppointment", label: "Preferred appointment", required: true },
    ],
    site: {
      domain: "willowcreekfamilymed.example",
      logoMark: "W",
      logoText: "Willow Creek",
      logoSub: "Family Medicine",
      nav: ["Services", "Providers", "Insurance", "Patient Portal"],
      phone: "(512) 555-0130",
      navCta: "Book a Visit",
      eyebrow: "Now accepting new patients",
      headline: "Care that knows you",
      headlineAccent: "and your whole family.",
      subhead:
        "Same-week appointments, on-site lab work and a care team that actually returns your calls. Most major insurance plans accepted.",
      primaryCta: "Become a patient",
      secondaryCta: "Meet our providers",
      stats: [
        { value: "3 days", label: "Avg. wait for a visit" },
        { value: "12", label: "Board-certified providers" },
        { value: "4.8★", label: "Patient rating" },
      ],
      services: [
        { icon: "stethoscope", title: "Primary care", body: "Annual physicals, chronic care and sick visits." },
        { icon: "baby", title: "Pediatrics", body: "Well-child checkups and vaccines, newborn to 18." },
        { icon: "heart", title: "Women's health", body: "Preventive screenings and family planning." },
      ],
      art: "medical",
      artCards: [
        { title: "Same-week visits", body: "Mornings, evenings & Saturdays" },
        { title: "Accepting new patients", body: "Most major insurance plans" },
      ],
      serif: false,
      colors: {
        bg: "#f3f8f5",
        surface: "#ffffff",
        ink: "#12302a",
        muted: "#5c726c",
        primary: "#1f7a5c",
        primaryInk: "#ffffff",
        accent: "#7cc4a4",
        heroFrom: "#d8efe4",
        heroTo: "#a8d8c2",
        line: "#dce9e2",
      },
    },
  },

  "real-estate": {
    id: "real-estate",
    label: "Real estate",
    cardTitle: "Summit & Stone Realty",
    cardBody: "Buyer and seller lead qualification: budget, financing, timeline and neighborhoods.",
    firmName: "Summit & Stone Realty",
    firmDescription: "residential real estate brokerage",
    botName: "Jordan",
    greeting:
      "Hey there! I'm Jordan with Summit & Stone. Are you thinking about buying, selling, or both?",
    teaser: "Looking to buy or sell? Let's chat",
    handoff:
      "an agent who specializes in their area will call them today with options that fit",
    rules: [
      "Be warm and upbeat, and match the visitor's energy.",
      "If they're buying, ask about financing (pre-approval). If they're selling, ask about the home they're selling instead of budget and financing, and record its details in notes.",
      "Don't give pricing guarantees or valuations; say an agent will prepare a market analysis.",
    ],
    schema: [
      {
        key: "transactionType",
        label: "Buying or selling",
        required: true,
        options: ["Buying", "Selling", "Buying & Selling"],
      },
      { key: "location", label: "Areas", required: true },
      {
        key: "propertyType",
        label: "Property type",
        required: true,
        options: ["Single-family", "Condo", "Townhouse", "Multi-family", "Land", "Commercial"],
      },
      { key: "bedrooms", label: "Bedrooms", required: false },
      { key: "budget", label: "Budget / price", required: true },
      {
        key: "financing",
        label: "Financing",
        required: false,
        hint: "Buyers only: Pre-approved (with amount), In progress, Cash, or Not started.",
      },
      {
        key: "timeline",
        label: "Timeline",
        required: true,
        options: ["ASAP", "1–3 months", "3–6 months", "6–12 months", "Just exploring"],
      },
      CONTACT_FIELDS[0],
      CONTACT_FIELDS[1],
      CONTACT_FIELDS[2],
      { key: "notes", label: "Must-haves & notes", required: false },
    ],
    site: {
      domain: "summitstonerealty.example",
      logoMark: "S",
      logoText: "Summit & Stone",
      logoSub: "Realty Group",
      nav: ["Buy", "Sell", "Neighborhoods", "Agents"],
      phone: "(303) 555-0150",
      navCta: "Free Home Valuation",
      eyebrow: "Denver Metro · Front Range",
      headline: "Find the place",
      headlineAccent: "you'll love to call home.",
      subhead:
        "Local agents who know every street, school and HOA. Our buyers close in 34 days on average, and our sellers get 101% of asking.",
      primaryCta: "Start my home search",
      secondaryCta: "What's my home worth?",
      stats: [
        { value: "1,400+", label: "Homes sold" },
        { value: "101%", label: "Avg. of list price" },
        { value: "11 days", label: "Avg. days on market" },
      ],
      services: [
        { icon: "key", title: "Buy with confidence", body: "Off-market listings and offer strategy that wins." },
        { icon: "trending", title: "Sell for more", body: "Pro staging, photography and pricing analysis." },
        { icon: "home", title: "Relocation", body: "Virtual tours and neighborhood guides for movers." },
      ],
      art: "realestate",
      artCards: [
        { title: "Just listed · Cedar Hills", body: "4 bd · 3 ba · $529,000" },
        { title: "Open house Saturday", body: "11am – 2pm · 812 Aspen Ct" },
      ],
      serif: false,
      colors: {
        bg: "#ffffff",
        surface: "#f6f7f9",
        ink: "#111827",
        muted: "#6b7280",
        primary: "#0f172a",
        primaryInk: "#ffffff",
        accent: "#e0703a",
        heroFrom: "#fbd8b8",
        heroTo: "#8fb3d9",
        line: "#e5e7eb",
      },
    },
  },

  cpa: {
    id: "cpa",
    label: "CPA / accounting",
    cardTitle: "Ledgerline CPA Group",
    cardBody: "Client onboarding: entity, services, revenue, tax situation and deadlines.",
    firmName: "Ledgerline CPA Group",
    firmDescription: "CPA and accounting firm for individuals and small businesses",
    botName: "Elliot",
    greeting:
      "Hi, I'm Elliot with Ledgerline CPA Group. Are you looking for help with personal taxes, a business, or both?",
    teaser: "Tax season stress? Talk to a CPA",
    handoff:
      "a CPA will reach out within one business day to schedule a consultation, and they'll get a secure link to upload documents",
    rules: [
      "Be professional and reassuring; people are sharing financial details.",
      "Don't give specific tax advice; say a CPA will walk through their options.",
      "If it's personal taxes only, skip businessName and annualRevenue.",
    ],
    schema: [
      {
        key: "clientType",
        label: "Client type",
        required: true,
        options: ["Individual", "Business", "Individual & Business"],
      },
      {
        key: "servicesNeeded",
        label: "Services needed",
        required: true,
        hint: "Comma-separated from: Tax preparation, Tax planning, Bookkeeping, Payroll, Business formation, IRS notice / audit support, Advisory.",
      },
      { key: "businessName", label: "Business name", required: false },
      {
        key: "annualRevenue",
        label: "Annual revenue",
        required: false,
        options: ["Under $100K", "$100K–$500K", "$500K–$1M", "$1M–$5M", "$5M+"],
      },
      {
        key: "taxSituation",
        label: "Tax situation",
        required: true,
        hint: "A concise summary of their situation and concerns, updated as you learn more.",
      },
      CONTACT_FIELDS[0],
      CONTACT_FIELDS[1],
      CONTACT_FIELDS[2],
      {
        key: "timeline",
        label: "Timeline",
        required: true,
        options: ["Immediately", "This quarter", "Before tax season", "Just exploring"],
      },
    ],
    site: {
      domain: "ledgerlinecpa.example",
      logoMark: "L",
      logoText: "Ledgerline",
      logoSub: "CPA Group",
      nav: ["Services", "Industries", "Resources", "About"],
      phone: "(415) 555-0170",
      navCta: "Book a Consult",
      eyebrow: "Tax · Bookkeeping · Advisory",
      headline: "Keep more of",
      headlineAccent: "what your business earns.",
      subhead:
        "Proactive tax planning and clean books for freelancers, founders and growing small businesses. Flat monthly pricing, no surprise invoices.",
      primaryCta: "Get a free consult",
      secondaryCta: "View pricing",
      stats: [
        { value: "$8,400", label: "Avg. yearly tax savings" },
        { value: "650+", label: "Businesses served" },
        { value: "1 day", label: "Response time" },
      ],
      services: [
        { icon: "calculator", title: "Tax planning & prep", body: "Year-round strategy, not just an April scramble." },
        { icon: "receipt", title: "Monthly bookkeeping", body: "Reconciled books and reports by the 10th." },
        { icon: "file", title: "Entity & S-Corp setup", body: "Pick the structure that minimizes your tax." },
      ],
      art: "cpa",
      artCards: [
        { title: "Next deadline", body: "Jan 15 · Q4 estimated taxes" },
        { title: "Client saved $11,200", body: "S-Corp election · design studio" },
      ],
      serif: false,
      colors: {
        bg: "#f5f7fb",
        surface: "#ffffff",
        ink: "#0b1b33",
        muted: "#5b6b82",
        primary: "#1d4ed8",
        primaryInk: "#ffffff",
        accent: "#14b8a6",
        heroFrom: "#0b1b33",
        heroTo: "#134e6f",
        line: "#e2e8f0",
      },
    },
  },
};

export const VERTICAL_IDS = Object.keys(VERTICALS);

export type IntakeResult = {
  summary: string;
  leadScore: number;
  priority: "Low" | "Medium" | "High" | "Urgent";
  nextStep: string;
  flags: string[];
};

export const PRIORITIES: IntakeResult["priority"][] = ["Low", "Medium", "High", "Urgent"];
