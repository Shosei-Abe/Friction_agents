import { NextResponse } from "next/server";
import { COACH_SYSTEM_PROMPT, offlineDeliberation, type ChatMessage } from "@/lib/deliberation";

/**
 * Deliberate-purchasing coach.
 * - With OPENAI_API_KEY: GPT-4 family model (OPENAI_MODEL, default gpt-4o).
 * - Without: deterministic offline deliberation, clearly labelled, so the
 *   assistant (and the build/deploy) works with no env vars.
 */
export async function POST(req: Request) {
  let body: { messages?: ChatMessage[]; product?: string; price?: number; currency?: string };
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const messages = (body.messages ?? []).filter(
    (m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim()
  ).slice(-20);
  if (!messages.length) {
    return NextResponse.json({ error: "messages with at least one user message are required" }, { status: 400 });
  }
  const ctx = { product: body.product, price: body.price, currency: body.currency };
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: offlineDeliberation(messages, ctx), mode: "offline", model: null });
  }
  const model = process.env.OPENAI_MODEL || "gpt-4o";
  const contextLine = ctx.product
    ? `The user is considering: ${ctx.product}${typeof ctx.price === "number" ? ` at ${ctx.currency ?? "€"}${ctx.price}` : ""}.`
    : "";
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: COACH_SYSTEM_PROMPT + (contextLine ? `\n${contextLine}` : "") },
          ...messages,
        ],
        max_tokens: 400,
      }),
    });
    if (!res.ok) {
      console.error("OpenAI chat failed:", res.status);
      return NextResponse.json(
        { reply: offlineDeliberation(messages, ctx), mode: "offline-fallback", model: null,
          warning: `GPT-4 request failed (${res.status}); answered in offline mode.` },
        { status: 200 }
      );
    }
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error("Empty model reply");
    return NextResponse.json({ reply, mode: "gpt-4", model });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { reply: offlineDeliberation(messages, ctx), mode: "offline-fallback", model: null,
        warning: "GPT-4 unreachable; answered in offline mode." },
      { status: 200 }
    );
  }
}
