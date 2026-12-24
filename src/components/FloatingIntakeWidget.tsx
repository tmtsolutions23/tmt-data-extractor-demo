"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Send, Loader2, CheckCircle2, Sparkles } from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type LeadDraft = {
  name?: string;
  business?: string;
  email?: string;
  phone?: string;
  town?: string;
  service?: string;
  language?: "en" | "es";
  need_summary?: string;
};

const DEMO_ROUTES = ["/intake", "/booking", "/receptionist", "/quotes", "/staging", "/voice-test"];

const INITIAL_GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm TMT's intake assistant. Looking for IT/email security help, a booking site, workflow automation, or AI document intake? Tell me what you're working on (English or Español).",
};

const QUICK_STARTERS = [
  "Fix email security / M365",
  "Build a booking / web portal",
  "Automate follow-ups / intake",
  "Hablar en Español",
];

export default function FloatingIntakeWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [leadState, setLeadState] = useState<LeadDraft>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState<{ leadId: string | null } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("tmt:open-chat", handler);
    return () => window.removeEventListener("tmt:open-chat", handler);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  // Don't overlap dedicated interactive demo sandboxes
  if (DEMO_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    return null;
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/tmt-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.filter((_, idx) => idx > 0), // omit static greeting from API payload
          state: leadState,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              data.error ||
              "Sorry, I hit a snag. You can use the contact form below or email info@tmtsolutions.tech.",
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        if (data.state) setLeadState(data.state);
        if (data.submitted) setSubmitted({ leadId: data.leadId ?? null });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection error — please use the contact form or email info@tmtsolutions.tech.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[380px] rounded-2xl border border-white/[0.12] bg-[#0B1221] shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-navy-900/90">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                  TMT Project Intake
                </p>
                <p className="text-[11px] text-slate-400">
                  Gihuber Then · Ossining, NY · EN / ES
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-amber-500 text-navy-950 font-medium rounded-br-sm"
                      : "bg-white/[0.06] text-slate-200 border border-white/[0.06] rounded-bl-sm"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="text-[11px] px-2.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3.5 py-2.5 bg-white/[0.06] text-slate-400 border border-white/[0.06] inline-flex items-center gap-2 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  Typing...
                </div>
              </div>
            )}

            {submitted && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Sent to Gihuber{submitted.leadId ? ` (${submitted.leadId})` : ""}.
                </span>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-white/[0.08] bg-navy-950/80">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question or describe your project..."
                disabled={loading}
                className="flex-1 rounded-xl border border-white/[0.1] bg-navy-900/80 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="p-2 rounded-xl bg-amber-500 text-navy-950 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-1.5 px-1">
              Avoid sharing sensitive patient, tax, or payment details.
            </p>
          </form>
        </div>
      )}

      {/* Launcher button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-navy-950 font-semibold text-xs sm:text-sm shadow-[0_8px_30px_rgba(251,191,36,0.3)] hover:shadow-[0_8px_35px_rgba(251,191,36,0.45)] transition-all cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        <span>{open ? "Close Chat" : "Ask TMT / Get a Quote"}</span>
      </button>
    </div>
  );
}
