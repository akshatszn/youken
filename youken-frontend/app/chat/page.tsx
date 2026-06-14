"use client";
import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { sendChatMessage } from "@/lib/api";
import clsx from "clsx";

interface Message { role: "user" | "assistant"; content: string; }

const suggestions = [
  "What are the most dangerous drug interactions I should watch for?",
  "Explain serotonin syndrome risk with SSRIs and tramadol",
  "What is the clinical significance of warfarin + amiodarone?",
  "How does FHIR R4 improve medication reconciliation?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text?: string) => {
    const content = text || input.trim();
    if (!content || loading) return;
    setInput("");
    const updated = [...messages, { role: "user" as const, content }];
    setMessages(updated);
    setLoading(true);
    try {
      const res = await sendChatMessage(updated);
      setMessages([...updated, { role: "assistant", content: res.reply }]);
    } catch (e: any) {
      setMessages([...updated, { role: "assistant", content: `Error: ${e.message}` }]);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 md:px-12 pt-28 pb-6 flex flex-col">
        <div className="mb-6">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">
            Powered by Groq · Llama 3.3 70B
          </span>
          <h1 className="font-display text-4xl font-bold text-on-surface">Clinical AI Chat</h1>
        </div>

        {/* Chat area */}
        <div className="flex-1 card p-6 mb-4 overflow-y-auto min-h-[400px] max-h-[60vh]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <div className="w-16 h-16 rounded-3xl bg-surface-container-high flex items-center justify-center mb-5 ai-glow">
                <span className="material-symbols-outlined text-secondary text-3xl">psychology</span>
              </div>
              <p className="font-display font-semibold text-lg text-on-surface mb-2">Clinical Intelligence Assistant</p>
              <p className="text-on-surface-variant text-sm max-w-md mb-8">
                Ask about drug interactions, clinical guidelines, FHIR standards, or anything related to medication safety.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)}
                    className="text-left p-4 rounded-2xl border border-outline-variant/30 hover:border-secondary/30 hover:bg-secondary/5 transition-all text-sm text-on-surface-variant hover:text-on-surface">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((m, i) => (
                <div key={i} className={clsx("flex gap-3", m.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <div className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                    m.role === "user" ? "bg-primary text-on-primary" : "bg-secondary/10 text-secondary"
                  )}>
                    <span className="material-symbols-outlined text-sm">{m.role === "user" ? "person" : "psychology"}</span>
                  </div>
                  <div className={clsx(
                    "max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-primary text-on-primary rounded-tr-sm"
                      : "bg-surface-container-low border border-outline-variant/20 text-on-surface rounded-tl-sm"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-secondary text-sm">psychology</span>
                  </div>
                  <div className="p-4 rounded-2xl rounded-tl-sm bg-surface-container-low border border-outline-variant/20 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Ask about drug interactions, clinical guidelines, FHIR..."
            className="input-field flex-1"
            disabled={loading}
          />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            className={clsx(
              "px-5 rounded-2xl font-display font-semibold text-sm transition-all flex items-center gap-2",
              !input.trim() || loading
                ? "bg-surface-container text-on-surface-variant cursor-not-allowed"
                : "btn-secondary"
            )}>
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
