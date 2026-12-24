"use client";
import { useRef, useState } from "react";
import { Mic, Send, Volume2 } from "lucide-react";

interface Msg { role: "user" | "assistant"; content: string }

/**
 * Voice-enabled conversational shopping assistant.
 * Voice in/out uses the browser Web Speech API as a no-key fallback;
 * when NEXT_PUBLIC_ELEVENLABS_AGENT_ID is set, the ElevenLabs ConvAI
 * widget (ElevenLabsClient) provides the voice agent instead/additionally.
 * Replies come from /api/chat (GPT-4 when OPENAI_API_KEY is set,
 * labelled offline deliberation otherwise).
 */
export function DeliberateAssistant() {
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Tell me what you're about to buy and why — I'll help you decide deliberately, not impulsively. You can type or use the microphone." },
  ]);
  const recognitionRef = useRef<any>(null);

  function speak(text: string) {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, product: product || undefined,
          price: price ? Number(price) : undefined }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || "Sorry, I could not respond.";
      setMode(data.mode ?? null);
      setMessages([...next, { role: "assistant", content: reply }]);
      speak(reply);
    } catch {
      setMessages([...next, { role: "assistant", content: "Network error — try the 24-hour rule: wait a day, then decide." }]);
    } finally { setBusy(false); }
  }

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition is not supported in this browser — please type instead."); return; }
    const rec = new SR();
    rec.lang = "en-US"; rec.interimResults = false;
    rec.onresult = (e: any) => send(e.results[0][0].transcript);
    recognitionRef.current = rec; rec.start();
  }

  return (
    <div className="card" style={{ padding: "var(--spacing-xl)", textAlign: "left" }}>
      <h3 className="mb-sm">Talk it through before you buy</h3>
      <p className="text-sm text-muted mb-md">
        Voice-enabled conversational assistant for deliberate purchasing decisions
        {mode ? ` · current mode: ${mode}` : ""}.
      </p>
      <div className="flex gap-md flex-wrap mb-md">
        <input aria-label="Product" placeholder="Product (optional)" value={product}
          onChange={(e) => setProduct(e.target.value)} style={{ flex: 2, minWidth: 160 }} />
        <input aria-label="Price" placeholder="Price € (optional)" inputMode="decimal" value={price}
          onChange={(e) => setPrice(e.target.value)} style={{ flex: 1, minWidth: 110 }} />
      </div>
      <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-sm)", maxHeight: 320, overflowY: "auto", marginBottom: "var(--spacing-md)" }}>
        {messages.map((m, i) => (
          <div key={i} className="text-sm" style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start",
            background: "var(--bg-tertiary)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-sm) var(--spacing-md)", maxWidth: "85%" }}>
            <strong>{m.role === "user" ? "You" : "Friction"}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div className="flex gap-md">
        <input aria-label="Message" placeholder="I want to buy… because…" value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(input); }} style={{ flex: 1 }} />
        <button type="button" className="btn btn-secondary" onClick={listen} aria-label="Speak"><Mic size={18} /></button>
        <button type="button" className="btn btn-secondary" onClick={() => speak(messages[messages.length - 1]?.content ?? "")} aria-label="Read last reply aloud"><Volume2 size={18} /></button>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => send(input)}>
          <Send size={18} /> {busy ? "Thinking…" : "Send"}
        </button>
      </div>
    </div>
  );
}
