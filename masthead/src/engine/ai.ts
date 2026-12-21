// Optional: let Claude act as the magazine's editor. It writes the headline,
// dek and pull quotes and tidies the structure. It is told never to add facts.
// The call goes straight from the browser to api.anthropic.com with the
// user's own key; nothing passes through a Masthead server (there isn't one).

import Anthropic from "@anthropic-ai/sdk";
import { analyze } from "./analyze";
import type { EditorialDoc, Kind } from "./types";

export const MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 (best)" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (faster)" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (fastest, cheapest)" },
];

const KINDS: Kind[] = ["essay", "explainer", "howto", "recipe", "travel", "comparison", "list", "qa", "code", "timeline", "report", "advice", "plan", "profile", "creative", "short"];

const str = { type: "string" } as const;
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["kind", "kicker", "headline", "dek", "sections", "pullQuotes", "stats", "imageQueries", "takeaways"],
  properties: {
    kind: { type: "string", enum: KINDS },
    kicker: str,
    headline: str,
    dek: str,
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["heading", "markdown"],
        properties: { heading: str, markdown: str },
      },
    },
    pullQuotes: { type: "array", items: str },
    stats: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["value", "label"], properties: { value: str, label: str } },
    },
    imageQueries: { type: "array", items: str },
    takeaways: { type: "array", items: str },
  },
} as const;

const SYSTEM = `You are the features editor of a beautifully designed magazine. You receive a reply that an AI assistant gave to a reader (and sometimes the reader's question). Your job is to prepare it for layout, not to rewrite it.

Rules:
- Never add facts, numbers, names, steps or claims that are not in the original. Never drop substantive content. You may cut chatbot filler ("Great question!", "Let me know if…", "I hope this helps").
- headline: 2–9 words, vivid and specific, the way a good magazine would title the piece. No clickbait, no colon-subtitles unless natural.
- kicker: 1–3 word section label (e.g. "Field Guide", "Test Kitchen", "The Explainer", "Head to Head").
- dek: one or two sentences (max 35 words) that sell the piece, drawn from its content.
- sections: the body, in order, as markdown. Keep the author's wording. Give each section a short heading when the original has natural divisions (use "" for an untitled opening section). Use ordered lists for sequential steps, bullet lists with **bold leads** for sets of recommendations, markdown tables for comparisons, "Day 1"/"1969"-style headings for itineraries and chronologies, headings ending in "?" for Q&A. Keep code blocks exactly.
- pullQuotes: 2–4 sentences quoted verbatim (or trimmed) from the text that would stop a reader flipping pages.
- stats: up to 4 striking numbers actually present in the text, value short (e.g. "72%", "3×", "20 min") and label 2–6 words.
- imageQueries: 5–8 concrete, photographable stock-photo search terms (2–3 words each) for the subjects in the piece. Concrete nouns, not abstractions.
- takeaways: 2–5 one-line key points, only if the piece has an argument or advice; otherwise [].
- kind: the content type that best fits.`;

export interface AiSettings {
  apiKey: string;
  model: string;
}

export async function editorialize(text: string, prompt: string, s: AiSettings, signal?: AbortSignal): Promise<EditorialDoc> {
  const client = new Anthropic({ apiKey: s.apiKey, dangerouslyAllowBrowser: true });
  const user = `${prompt.trim() ? `<reader_question>\n${prompt.trim()}\n</reader_question>\n\n` : ""}<assistant_reply>\n${text}\n</assistant_reply>`;

  // Opus 5.5 and Sonnet 5.5 take server-side fallbacks: if the model declines
  // on policy grounds, the API retries on its default fallback model.
  const withFallback = s.model === "claude-opus-5-5" || s.model === "claude-sonnet-5-5";
  const stream = client.beta.messages.stream(
    {
      model: s.model,
      max_tokens: 32000,
      system: SYSTEM,
      messages: [{ role: "user", content: user }],
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA as any } },
      ...(withFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    },
    { signal },
  );
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("Claude declined to edit this text. Try the offline layout instead.");
  if (msg.stop_reason === "max_tokens") throw new Error("The text was too long for one pass. Try a shorter excerpt.");
  const out = msg.content.find((b) => b.type === "text");
  if (!out || out.type !== "text") throw new Error("Claude returned no text.");
  const j = JSON.parse(out.text) as {
    kind: Kind;
    kicker: string;
    headline: string;
    dek: string;
    sections: { heading: string; markdown: string }[];
    pullQuotes: string[];
    stats: { value: string; label: string }[];
    imageQueries: string[];
    takeaways: string[];
  };

  // Re-run the structural pass over Claude's cleaned markdown so every
  // template gets its steps / items / timeline / tables, then lay Claude's
  // editorial choices over the top.
  const md = j.sections.map((x) => (x.heading ? `## ${x.heading}\n\n` : "") + x.markdown).join("\n\n");
  const base = analyze(md, prompt, { takeDek: false });
  return {
    ...base,
    kind: KINDS.includes(j.kind) ? j.kind : base.kind,
    kicker: j.kicker || base.kicker,
    headline: j.headline || base.headline,
    dek: j.dek || base.dek,
    pullQuotes: j.pullQuotes.length ? j.pullQuotes : base.pullQuotes,
    stats: j.stats.length ? j.stats : base.stats,
    imageQueries: j.imageQueries.length ? [...j.imageQueries, ...base.imageQueries] : base.imageQueries,
    takeaways: j.takeaways.length ? j.takeaways : base.takeaways,
    source: "claude",
  };
}

export function describeError(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError) return "That API key was rejected. Check it in Settings.";
  if (e instanceof Anthropic.PermissionDeniedError) return "This key can't use that model. Pick another in Settings.";
  if (e instanceof Anthropic.RateLimitError) return "Rate limited. Wait a moment and try again.";
  if (e instanceof Anthropic.APIConnectionError) return "Couldn't reach api.anthropic.com. Check your connection.";
  if (e instanceof Anthropic.APIError) return `Claude API error ${e.status}: ${e.message}`;
  if (e instanceof Error) return e.message;
  return String(e);
}
