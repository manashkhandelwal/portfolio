"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, Sparkles, X } from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CHAT_OPEN_EVENT } from "./chat-events";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What is BookMyLawyer?",
  "What's his strongest technical work?",
  "Tell me about the Olympiad OCR pipeline",
  "What's his tech stack?",
];

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hi! I'm Manash's AI assistant. Ask me anything about his projects, experience or skills. I only know what's on this site, so for anything else I'll point you to him directly.",
};

/** Renders **bold** and bare links; everything else as plain text. */
function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(p))
      return (
        <a key={i} href={p} target="_blank" rel="noreferrer" className="underline decoration-accent underline-offset-2">
          {p.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busy) return;
      const history = [...messages.filter((m) => m !== GREETING), { role: "user", content: q } as Msg];
      setMessages([...messages, { role: "user", content: q }, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-12) }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error ?? "The assistant is unavailable right now.");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
        }
        if (!acc) throw new Error("No answer came back. Please try again.");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setMessages((m) => [
          ...m.slice(0, -1),
          { role: "assistant", content: `⚠ ${err instanceof Error ? err.message : "Something went wrong."}` },
        ]);
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages],
  );

  // Open from anywhere on the page, optionally with a question.
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) setTimeout(() => send(q), 250);
      else setTimeout(() => inputRef.current?.focus(), 250);
    };
    window.addEventListener(CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, onOpen);
  }, [send]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  function reset() {
    abortRef.current?.abort();
    setBusy(false);
    setMessages([GREETING]);
  }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 28, delay: 0.2 }}
            onClick={() => setOpen(true)}
            className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full bg-fg py-3 pr-5 pl-4 text-sm font-medium text-bg shadow-card transition-transform hover:scale-[1.03] sm:right-6 sm:bottom-6"
            aria-label="Open AI chat about Manash"
          >
            <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-fg">
              <Sparkles className="size-3.5" />
            </span>
            Ask about me
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Chat with Manash's AI assistant"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            style={{ transformOrigin: "bottom right" }}
            className="card fixed inset-x-3 bottom-3 z-50 flex h-[min(620px,calc(100dvh-24px))] flex-col overflow-hidden sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[400px]"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-fg font-serif text-lg italic text-bg">m</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Ask about Manash</p>
                <p className="flex items-center gap-1.5 text-xs text-faint">
                  <span className="size-1.5 rounded-full bg-accent" /> AI assistant · answers from his portfolio
                </p>
              </div>
              <button type="button" onClick={reset} aria-label="Start over" className="grid size-8 place-items-center rounded-full text-muted hover:bg-fg/5 hover:text-fg">
                <RotateCcw className="size-4" />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid size-8 place-items-center rounded-full text-muted hover:bg-fg/5 hover:text-fg">
                <X className="size-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user" ? "rounded-br-md bg-fg text-bg" : "rounded-bl-md border border-line bg-bg"
                    }`}
                  >
                    {m.content ? (
                      renderInline(m.content)
                    ) : (
                      <span className="flex gap-1 py-1" aria-label="Thinking">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="typing-dot size-1.5 rounded-full bg-muted" style={{ animationDelay: `${d * 0.15}s` }} />
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={onSubmit} className="border-t border-line p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-line bg-bg p-1.5 pl-3.5 focus-within:border-fg">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  rows={1}
                  maxLength={800}
                  placeholder="Ask anything about Manash…"
                  aria-label="Your question"
                  className="max-h-28 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-faint"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send"
                  className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg transition-opacity disabled:opacity-40"
                >
                  <ArrowUp className="size-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-faint">AI can make mistakes. Confirm anything important with Manash.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
