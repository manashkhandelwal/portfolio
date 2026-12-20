// Single source of truth for the site AND the AI chat's knowledge.
// Edit facts here; the chat assistant reads the same data (see src/lib/knowledge.ts).

export const profile = {
  name: "Manash Khandelwal",
  shortName: "Manash",
  role: "Full-stack Software Engineer",
  headline: "Founder of BookMyLawyer. Full-stack engineer who ships to production.",
  location: "India",
  email: "manashkhandelwal171@gmail.com",
  links: {
    github: "https://github.com/manashkhandelwal",
    linkedin: "https://www.linkedin.com/in/manashkhandelwal",
    resume: "/Manash_Khandelwal_Resume.pdf",
  },
  summary:
    "Full-stack software engineer (TypeScript, Node.js, React, Next.js, Python) shipping production systems: REST APIs, MongoDB, real-time apps, Cloudflare and retrieval-augmented generation (RAG). Founder of BookMyLawyer (legal-tech, pre-launch), builder of the Kya Pehno? Android app, and freelancer behind an OCR pipeline that has digitised 53,000+ forms.",
};

export type Stat = { value: number; prefix?: string; suffix: string; label: string };

export const stats: Stat[] = [
  { value: 450, suffix: "+", label: "commits shipped to production codebases" },
  { value: 53567, suffix: "", label: "paper forms digitised by my OCR pipeline" },
  { value: 87, prefix: "−", suffix: "%", label: "main JS bundle cut by code splitting" },
  { value: 50, suffix: "×+", label: "growth in daily Google Search impressions" },
];

export type Featured = {
  slug: "bookmylawyer" | "pehno" | "olympiad";
  kicker: string;
  title: string;
  tagline: string;
  role: string;
  period: string;
  status: string;
  description: string;
  highlights: string[];
  stack: string[];
  /** GitHub repository. Set repoPrivate: false once the repo is public. */
  repo?: string;
  repoPrivate?: boolean;
  live?: string;
};

export const featured: Featured[] = [
  {
    slug: "bookmylawyer",
    kicker: "Startup",
    title: "BookMyLawyer",
    tagline: "legal help that starts free.",
    role: "Founder & engineer",
    period: "2026 — now",
    status: "Pre-launch",
    description:
      "A legal-services platform for India, built around Bar Council rules. Vidhi AI, a free RAG assistant, answers questions from official statutes and court judgments with page-level citations, then hands people to verified advocates for paid chat consultations.",
    highlights: [
      "Vidhi AI: BGE embeddings + FAISS + BM25 fused with Reciprocal Rank Fusion and a cross-encoder reranker; answers only from retrieved statutes and judgments, with inline citations to the exact PDF page",
      "Groq LLMs (gpt-oss-120b) with an ordered model-fallback chain and Hindi/Hinglish query rewriting; urgent matters surface helplines first",
      "Idempotent prepaid-wallet ledger (hold → settle → refund) on single conditional atomic updates and integer-paise money, with separate GST-aware invoices per payment",
      "Leak-proof Socket.IO chat that masks phones, emails, UPI IDs and links (even spelled-out digits); AES-256-GCM encryption at rest, data export/deletion and a staff access log",
      "Rule 36-compliant neutral advocate directory; web (React 19), Android app and a Docker Compose stack, guarded by a 191-check API smoke suite",
    ],
    stack: ["TypeScript", "Node.js", "Express 5", "MongoDB", "Socket.IO", "React 19", "FastAPI", "FAISS", "Groq", "Docker"],
    repo: "https://github.com/manashkhandelwal/vidhi_ai",
    repoPrivate: true,
  },
  {
    slug: "pehno",
    kicker: "Side project",
    title: "Kya Pehno?",
    tagline: "what should the family wear?",
    role: "Solo builder",
    period: "2026 — now",
    status: "Android, beta in Dec 2026",
    description:
      "A family wardrobe planner for Android. Catalogue everyone's clothes, get outfit suggestions for the occasion and weather, plan looks on a calendar, dress the whole family for weddings and themed events, and pack for trips with a return check that flags anything missing.",
    highlights: [
      "Explainable rule-based stylist that ranks diverse outfits with reasons. No LLM in the loop, so it is fast, free and predictable",
      "AI scan: Gemini vision suggests a garment's type, colours, fabric and brand from a photo, constrained to the app's own catalogue and validated with Zod; opt-in, 30 scans a day",
      "Free-text dress codes (“Sangeet: jewel tones, no red”) plus wear/avoid colour palettes, turned into looks for each family member",
      "Google sign-in or email codes (HMAC-hashed, rate-limited), JWT in the Android Keystore, photos re-encoded to WebP in private Cloudflare R2",
      "Admin console with audit log, in-app update prompts, API on Render, and 132 unit + end-to-end tests",
    ],
    stack: ["Expo", "React Native", "TypeScript", "Express 5", "Mongoose", "Zod", "Gemini", "Cloudflare R2"],
    repo: "https://github.com/manashkhandelwal/kya-pehno",
    repoPrivate: true,
  },
  {
    slug: "olympiad",
    kicker: "Freelance",
    title: "Olympiad Form Scanner",
    tagline: "paper in, clean Excel out.",
    role: "Freelance engineer",
    period: "2026",
    status: "53,567 forms delivered",
    description:
      "An OCR pipeline for a school olympiad across Bihar and Jharkhand: scanned student registration forms are aligned to a template, read with one cached Google Vision call each, validated, and exported as district-wise Excel sheets.",
    highlights: [
      "53,567 forms across 12 districts and 26 lots; only 8.3% needed a person, at about ₹0.13 of OCR per form",
      "Template alignment on printed registration squares, then masked box-line removal before one cached Google Vision call per form",
      "Custom PyTorch CNN digit reader, trained on the project's own reviewed boxes, fills phone and date-of-birth digits Vision missed",
      "LLM review of flagged forms lifted field accuracy sharply, e.g. student names 78% → 99% and phones 89% → 97%",
      "Review site on Cloudflare Workers + D1 with a private R2 bucket per district; district master workbooks rebuilt automatically",
    ],
    stack: ["Python", "OpenCV", "PyTorch", "Google Vision", "Cloudflare Workers", "D1", "R2"],
    repo: "https://github.com/manashkhandelwal/form-scannner",
    repoPrivate: true,
  },
];

export type Job = {
  company: string;
  title: string;
  period: string;
  place: string;
  points: string[];
  stack: string[];
};

export const experience: Job[] = [
  {
    company: "BookMyCA (Aayu Consulting Group)",
    title: "Software Developer Intern",
    period: "Jul 2026 — Present",
    place: "Jaipur, India",
    points: [
      "Shipped 450+ commits across three production codebases (Management Suite, bookmyca.in, AI Subsidy Finder); the suite is used daily by about 25 staff.",
      "Split the React SPA into lazy-loaded modules: main bundle 3,636 kB → 459 kB (−87%), initial JS on slow 4G ~4.9 s → ~0.7 s.",
      "Built GST, ITR and audit desks: GSTR-1 JSON export, live Tally sync with GSTIN/PAN lookup, and a check that reconciles the Trial Balance ledger by ledger. Added multi-tenant firm isolation.",
      "Built real-time Socket.IO + WebRTC team chat (group calls, mentions, pins, file sharing), 2FA with a password policy, an Android app with fingerprint login and push, and Brevo email campaigns.",
      "Relaunched the Next.js site on Cloudflare with scheme hubs for 18+ states: 211K Google impressions and 2.68K clicks in three months, with daily impressions up ~50× since June.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "React", "TypeScript", "Next.js", "Cloudflare"],
  },
  {
    company: "Freelance",
    title: "Software Developer",
    period: "Jun 2024 — Present",
    place: "Remote",
    points: [
      "Olympiad form digitisation: 53,567 registration forms across 12 districts at about ₹0.13 of OCR per form. A PyTorch digit reader plus LLM review lifted name accuracy from 78% to 99%; only 8.3% of forms needed a person.",
      "Certificate verification for a medical institute: QR codes and barcodes with 128-bit tokens for 547 certificates, plus a static verification site.",
      "Sir Laundry Basket (2024): a laundry pickup and delivery platform built with SvelteKit, Firebase Auth and Cloud Firestore.",
    ],
    stack: ["Python", "OpenCV", "PyTorch", "Google Vision", "Cloudflare", "SvelteKit", "Firebase"],
  },
];

export type Project = { title: string; blurb: string; stack: string[]; href?: string; demo?: string };

export const projects: Project[] = [
  {
    title: "FlowMind AI",
    blurb: "Multi-agent Gemini pipeline that turns messy input into prioritised tasks and calendar events, with Google OAuth and Firestore sync.",
    stack: ["TypeScript", "Gemini", "Firebase", "Docker"],
    href: "https://github.com/manashkhandelwal/Flowmind-Reclaim-Your-Focus",
    demo: "https://flowmind-ai-266105687127.us-central1.run.app/",
  },
  {
    title: "Spot the Fake Photo",
    blurb: "Detects screen-recaptured photos from eight handcrafted signals (FFT peaks, glare, JPEG artefacts): 90.1% balanced accuracy at ~20 ms per image on CPU.",
    stack: ["Python", "OpenCV", "SciPy", "FFT"],
    href: "https://github.com/manashkhandelwal/Recapture-Detection",
    demo: "https://recapture-detection.streamlit.app/",
  },
  {
    title: "Hybrid RAG",
    blurb: "BM25 + FAISS retrieval fused for Gemini answers. The research that grew into Vidhi AI.",
    stack: ["Python", "FAISS", "BM25", "Gemini"],
    href: "https://github.com/manashkhandelwal/Hybrid-RAG-BM25-FAISS-Gemini",
  },
  {
    title: "GeoSense",
    blurb: "Geopolitical intelligence platform that turns large-scale GDELT event data into actionable insight.",
    stack: ["Python", "Data", "NLP"],
    href: "https://github.com/manashkhandelwal/GeoSense",
  },
  {
    title: "ifTheyDo",
    blurb: "Helped Bennett University students find a prom partner, behind secure Azure (university) authentication.",
    stack: ["TypeScript", "Azure AD", "Vercel"],
    href: "https://github.com/manashkhandelwal/ifTheyDo",
    demo: "https://promcom-udgl.vercel.app",
  },
  {
    title: "Grocery Object Detector",
    blurb: "YOLOv8 + Streamlit app that recognises grocery products on shelves to automate retail counting.",
    stack: ["YOLOv8", "Python", "Streamlit"],
    href: "https://github.com/manashkhandelwal/grocery-store-object-detector-streamlit",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL", "C++"] },
  { group: "Backend", items: ["Node.js", "Express", "FastAPI", "REST", "Socket.IO", "WebRTC", "JWT", "Razorpay"] },
  { group: "Frontend", items: ["React", "Next.js", "SvelteKit", "React Native / Expo", "Tailwind CSS", "MUI"] },
  { group: "Data", items: ["MongoDB", "Firestore", "Cloudflare D1", "SQL"] },
  { group: "Cloud", items: ["Cloudflare Workers / R2 / D1", "GCP", "Firebase", "Docker", "Railway"] },
  { group: "AI / ML", items: ["RAG", "FAISS", "BM25", "LangChain", "Gemini", "Google Vision OCR", "OpenCV", "PyTorch", "scikit-learn"] },
];

export const education = {
  school: "Bennett University, Greater Noida",
  degree: "B.Tech, Computer Science & Engineering (Artificial Intelligence)",
  period: "2023 — 2027",
  grade: "CGPA 8.64 / 10",
};

export const achievements: { title: string; detail: string; year: string }[] = [
  { title: "Winner, Web3 track", detail: "Hackaccino 4.0, 100+ teams (CSI, Bennett University)", year: "2026" },
  { title: "337 LeetCode problems", detail: "185 Medium and 64 Hard, solved in 2025–26", year: "2026" },
  { title: "Certified System Administrator", detail: "ServiceNow CSA", year: "2026" },
  { title: "Top 5% of 4,000+", detail: "NPTEL Business Intelligence & Analytics", year: "2026" },
  { title: "Vice President", detail: "Bennett Cloud Computing Club. Led Cloud 101 for 250+ participants", year: "2024–25" },
];

export const marquee = [
  "TypeScript", "Next.js", "Node.js", "React", "MongoDB", "FastAPI", "Python", "RAG",
  "FAISS", "Socket.IO", "WebRTC", "Cloudflare", "PyTorch", "OpenCV", "Docker", "React Native",
];
