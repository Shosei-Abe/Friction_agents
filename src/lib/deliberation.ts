export interface ChatMessage { role: "user" | "assistant"; content: string }
export interface DeliberationContext { product?: string; price?: number; currency?: string }

/** Deterministic, clearly-labelled fallback used when no OpenAI key is
 * configured. It asks the deliberation questions Friction is built around;
 * it does not pretend to be an AI model. */
export function offlineDeliberation(messages: ChatMessage[], ctx: DeliberationContext = {}): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content?.trim() ?? "";
  const item = ctx.product?.trim() || "this purchase";
  const price = typeof ctx.price === "number" && Number.isFinite(ctx.price)
    ? ` (${ctx.currency ?? "€"}${ctx.price.toFixed(2)})` : "";
  const turns = messages.filter((m) => m.role === "user").length;
  if (turns <= 1) {
    return `Let's slow down on ${item}${price}. Before deciding: (1) What problem does it solve that you actually have today? (2) Would you still want it in 7 days? (3) What would you give up to pay for it? Answer in your own words and I'll help you weigh it. (Offline mode: set OPENAI_API_KEY for the GPT-4 coach, or NEXT_PUBLIC_ELEVENLABS_AGENT_ID for the ElevenLabs voice agent.)`;
  }
  if (/need|work|broken|replace|essential|deadline/i.test(last)) {
    return `That sounds like a genuine need rather than an impulse. Check two things before buying ${item}${price}: is this the right model/price (compare one alternative), and does it fit this month's budget without borrowing? If both are yes, buying deliberately is reasonable. If either is no, wait 24 hours and revisit.`;
  }
  if (/want|sale|discount|deal|bored|treat|impulse|just/i.test(last)) {
    return `That leans impulse. Try the 24-hour rule for ${item}${price}: leave it in the cart, note what triggered the urge, and only buy tomorrow if you can name a concrete use in the next 7 days. Want me to help you set a savings goal for the same amount instead?`;
  }
  return `Thanks — weigh ${item}${price} against three tests: use (will you use it weekly?), timing (does waiting a week cost you anything?), and budget (what does it displace?). If it passes all three, proceed deliberately; if it fails any, waiting is the cheaper decision. Tell me how it scores and I'll give a final recommendation.`;
}

export const COACH_SYSTEM_PROMPT = `You are Friction, a voice-enabled conversational shopping assistant for deliberate purchasing decisions. Your job is to add healthy friction before a purchase: ask short, non-judgmental questions about need vs want, timing, budget impact, and alternatives; surface impulse triggers; and end with a clear recommendation (buy deliberately, wait 24 hours, or skip) with brief reasoning. Keep replies concise and conversational because they may be read aloud. Never invent prices, savings statistics, or product facts you were not given.`;
