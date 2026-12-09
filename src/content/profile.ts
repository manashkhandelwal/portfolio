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
    "Full-stack software engineer (Node.js, TypeScript, React, Next.js, Python) with production internship experience. Strong in REST APIs, MongoDB, real-time systems, Cloudflare R2/Workers and retrieval-augmented generation (RAG). Founder of BookMyLawyer, a legal marketplace in development.",
};

export type Stat = { value: number; prefix?: string; suffix: string; label: string };

export const stats: Stat[] = [
  { value: 400, suffix: "+", label: "commits shipped to production via PRs" },
  { value: 50000, suffix: "+", label: "paper forms digitised by my OCR pipeline" },
  { value: 87, prefix: "−", suffix: "%", label: "main JS bundle cut by code splitting" },
  { value: 15, suffix: "×", label: "growth in Google Search impressions" },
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
    period: "2025 — now",
    status: "In development",
    description:
      "A legal marketplace for India. Vidhi AI, a free hybrid-RAG assistant, answers questions grounded in Indian statutes with page citations, then routes people to Bar-verified advocates for per-minute chat from a prepaid wallet.",
    highlights: [
      "Hybrid RAG: BGE embeddings + FAISS + BM25, fused with Reciprocal Rank Fusion and a cross-encoder reranker, over 8 Indian statutes with page citations",
      "Idempotent wallet ledger (hold → settle → refund) with single conditional atomic updates and integer-paise money",
      "Leak-proof real-time chat that masks phone numbers, emails, UPI IDs and links, even spelled-out digits",
      "AES-256-GCM encryption at rest for messages, documents and contact data; advocate onboarding + admin verification console",
      "Web (React 19 + Vite), Android app, and a Docker Compose stack behind Caddy",
    ],
    stack: ["TypeScript", "Node.js", "Express", "MongoDB", "Socket.IO", "React", "FastAPI", "FAISS", "Docker"],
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
    status: "Android beta",
    description:
      "A family wardrobe planner for Android. Catalogue everyone's clothes, get outfit suggestions for an occasion and the weather, plan looks on a calendar, dress the whole family for events like weddings, and pack for trips with a return check that flags anything missing.",
    highlights: [
      "Explainable rule-based stylist that ranks diverse outfits with reasons. No LLM, so it is fast and predictable",
      "Free-text dress codes (“Sangeet: jewel tones, no red”) plus wear/avoid colour palettes, parsed into looks for each family member",
      "Outfit calendar and trip packing: “Pack my bag” moves items out of daily suggestions; a return check flags Missing or In laundry",
      "Google sign-in or email codes (HMAC-hashed, rate-limited), JWT in the Android Keystore, photos as WebP in private Cloudflare R2",
      "Admin console with audit log, in-app update prompts, and 105 unit + end-to-end API tests",
    ],
    stack: ["Expo", "React Native", "TypeScript", "Express 5", "Mongoose", "Zod", "Cloudflare R2"],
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
    status: "Delivered, district by district",
    description:
      "An OCR pipeline for a school olympiad across Bihar and Jharkhand: scanned student registration forms are aligned to a template, read with one cached Google Vision call each, validated, and exported as district-wise Excel sheets.",
    highlights: [
      "50,000+ forms processed; manual review down to 5–13% of forms at about ₹0.13 per form",
      "Template alignment on printed registration squares, then box-line removal before OCR",
      "Custom PyTorch digit reader fills phone and date-of-birth digits that Vision missed",
      "AI review pass looks at every flagged form first, so people only see what is truly ambiguous",
      "Review site on Cloudflare Workers + D1 with private R2 buckets for scans",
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
      "Shipped 400+ commits through pull requests across three production codebases (Management Suite, bookmyca.in, AI Subsidy Finder), used daily by about 25 staff.",
      "Split the React SPA into lazy-loaded modules: main bundle 3,636 kB → 459 kB (−87%), initial JS on slow 4G ~4.9 s → ~0.7 s.",
      "Built an accounting workspace (GST summary, GSTR-1 JSON export, Tally/Vyapar import) and an audit module that reconciles to the Trial Balance, with multi-tenant firm isolation.",
      "Built real-time Socket.IO + WebRTC team chat with group calls, polls and file sharing; added an LLM advisory with fallback and OCR to the AI Subsidy Finder.",
      "Relaunched the Next.js site on Cloudflare with R2 media, SSR, sitemaps and structured data. Search impressions grew ~15× in five months.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "React", "TypeScript", "Next.js", "Cloudflare"],
  },
  {
    company: "Sir Laundry Basket",
    title: "Web Development Intern (Freelance)",
    period: "Jun 2024 — Jul 2024",
    place: "Remote",
    points: ["Built a laundry pickup and delivery platform with SvelteKit, Firebase Auth and Cloud Firestore."],
    stack: ["SvelteKit", "Firebase", "Firestore"],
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
  { title: "Certified System Administrator", detail: "ServiceNow CSA", year: "2026" },
  { title: "Top 5% of 4,000+", detail: "NPTEL Business Intelligence & Analytics", year: "2026" },
  { title: "Vice President", detail: "Bennett Cloud Computing Club. Led Cloud 101 for 250+ participants", year: "2024–25" },
];

export const marquee = [
  "TypeScript", "Next.js", "Node.js", "React", "MongoDB", "FastAPI", "Python", "RAG",
  "FAISS", "Socket.IO", "WebRTC", "Cloudflare", "PyTorch", "OpenCV", "Docker", "React Native",
];
