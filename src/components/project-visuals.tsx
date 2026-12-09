// Hand-built UI vignettes for each featured project (no screenshots needed).
import { BadgeCheck, Lock, Luggage, Scale, Shirt, Sparkles } from "lucide-react";

export function LawyerVisual() {
  return (
    <div className="flex h-full flex-col gap-3 p-5 sm:p-7">
      <div className="flex items-center gap-2 text-xs text-muted">
        <Scale className="size-3.5 text-accent" /> Vidhi AI
        <span className="ml-auto rounded-full bg-fg/5 px-2 py-0.5 font-mono text-[10px]">free</span>
      </div>
      <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-fg px-4 py-2.5 text-sm text-bg">
        A shop refuses to replace my defective phone. What can I do?
      </div>
      <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-bg px-4 py-3 text-sm leading-relaxed">
        You can file a complaint with the District Consumer Commission, ideally after a written notice to the seller…
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="chip !bg-accent-soft !text-accent">Consumer Protection Act, 2019</span>
          <span className="chip">cited page</span>
        </div>
      </div>
      <div className="mt-auto flex items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-3">
        <div className="grid size-9 place-items-center rounded-full bg-accent-soft font-serif text-lg italic text-accent">
          a
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-sm font-medium">
            Adv. A. Sharma <BadgeCheck className="size-3.5 text-accent" />
          </p>
          <p className="truncate font-mono text-[11px] text-faint">call me on ●●●●● ●●●●● [masked]</p>
        </div>
        <Lock className="size-4 shrink-0 text-faint" />
      </div>
    </div>
  );
}

const OUTFITS = [
  { name: "Ivory kurta", sub: "Papa · cotton", tone: "#e9dfcc" },
  { name: "Emerald lehenga", sub: "Maa · silk", tone: "#2f6b57" },
  { name: "Navy bandhgala", sub: "You · wool blend", tone: "#22304a" },
];

export function PehnoVisual() {
  return (
    <div className="flex h-full items-center justify-center p-5 sm:p-7">
      <div className="w-[230px] rounded-[2rem] border-[6px] border-fg bg-bg p-3 shadow-card">
        <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-fg/20" />
        <p className="font-mono text-[10px] uppercase tracking-wider text-faint">Sangeet · Sat</p>
        <p className="mt-0.5 text-sm font-semibold leading-tight">
          Jewel tones, <span className="font-serif font-normal italic">no red</span>
        </p>
        <div className="mt-3 space-y-2">
          {OUTFITS.map((o) => (
            <div key={o.name} className="flex items-center gap-2.5 rounded-xl border border-line p-2">
              <span className="grid size-8 place-items-center rounded-lg" style={{ background: o.tone }}>
                <Shirt className="size-4 text-white/80" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{o.name}</p>
                <p className="truncate text-[10px] text-faint">{o.sub}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          <span className="flex flex-1 items-center justify-center gap-1 rounded-full bg-accent py-1.5 text-[10px] font-medium text-accent-fg">
            <Sparkles className="size-3" /> Style me
          </span>
          <span className="flex flex-1 items-center justify-center gap-1 rounded-full border border-line py-1.5 text-[10px]">
            <Luggage className="size-3" /> Pack
          </span>
        </div>
      </div>
    </div>
  );
}

const FIELDS = [
  { label: "Student name", value: "R A H U L  K U M A R", status: "ok" },
  { label: "Date of birth", value: "1 4 / 0 3 / 2 0 1 2", status: "ok" },
  { label: "Contact", value: "9 8 • • • • • 2 1 0", status: "digit" },
  { label: "Email", value: "rahul.k@…", status: "review" },
] as const;

export function OlympiadVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-5 sm:p-7">
      <div className="relative rounded-2xl border border-line bg-bg p-4">
        {/* registration squares the pipeline aligns on */}
        {["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((pos) => (
          <span key={pos} className={`absolute ${pos} size-2.5 bg-fg/30`} />
        ))}
        <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Registration form</p>
        <div className="space-y-2.5">
          {FIELDS.map((f) => (
            <div key={f.label} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-[11px] text-muted">{f.label}</span>
              <span className="flex-1 truncate rounded-md border border-line bg-bg-elev px-2 py-1 font-mono text-[11px] tracking-wider">
                {f.value}
              </span>
              <span
                className={`w-14 shrink-0 rounded-full px-1.5 py-0.5 text-center font-mono text-[9px] uppercase ${
                  f.status === "ok"
                    ? "bg-fg text-bg"
                    : f.status === "digit"
                      ? "bg-accent-soft text-accent"
                      : "border border-dashed border-accent text-accent"
                }`}
              >
                {f.status === "ok" ? "Vision" : f.status === "digit" ? "Torch" : "Review"}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-line bg-bg px-4 py-2.5 font-mono text-[11px]">
        <span className="text-muted">patna/master.xlsx</span>
        <span>
          50,000<span className="text-accent">+</span> forms
        </span>
      </div>
    </div>
  );
}
