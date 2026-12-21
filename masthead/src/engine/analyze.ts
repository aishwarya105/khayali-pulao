// The offline editor: reads a chatbot reply (markdown or plain text) and
// pulls out the furniture a magazine needs: headline, dek, pull quotes,
// stats, steps, lists, Q&A, timelines, tables. No network, no key.

import { marked, type Token, type Tokens } from "marked";
import type { Chapter, VideoInfo, VideoType, Block, EditorialDoc, Item, Kind, Section, Stat, TimelineEvent } from "./types";
import { sanitizeInline, stripTags } from "./sanitize";
import { allRanges, chipTimes, countGroups, groupRe, stripTimes, type Range } from "./timecode";

const inline = (s: string) => chipTimes(sanitizeInline(marked.parseInline(s, { async: false }) as string));
const plain = (html: string) => stripTags(html).replace(/\s+/g, " ").trim();

const PREAMBLE =
  /^(sure|certainly|absolutely|of course|great (?:question|choice|idea|pick)|good (?:question|choice|news)|excellent (?:question|choice)|what a (?:great|lovely|fun) [a-z]+|happy to help|okay|ok|alright|i'd be happy|i can help|love this)\b[^\n]*?(?:[:!.]|\n)\s*/i;
const SIGNOFF =
  /\n+(?:let me know|would you like|i hope this helps|hope this helps|feel free to|if you(?:'d| would) like|happy to (?:help|go)|want me to|shall i)[^\n]*$/i;

/** Remove chatbot throat-clearing ("Sure! Here's…", "Let me know if…"). */
export function stripChatter(text: string): string {
  let t = text.replace(/\r\n/g, "\n").trim();
  for (let i = 0; i < 2; i++) {
    const m = t.match(PREAMBLE) ?? t.match(/^here(?:'s| is| are)[^\n]{0,140}:\s*\n/i);
    // Only strip when the opener is a short line and there's real content after it.
    if (m && m[0].length < 160 && t.length - m[0].length > 80) t = t.slice(m[0].length).trim();
    const s = t.match(SIGNOFF);
    if (s && t.length - s[0].length > 80) t = t.slice(0, t.length - s[0].length).trim();
  }
  return t;
}

function listItemText(it: Tokens.ListItem): string {
  const lines = it.text.split("\n").map((l) => l.trim()).filter(Boolean);
  const head = lines[0] ?? "";
  const rest = lines.slice(1).map((l) => l.replace(/^[-*+]\s+|^\d+[.)]\s+/, ""));
  return rest.length ? `${head} — ${rest.join(" · ")}` : head;
}

function toBlocks(tokens: Token[]): Block[] {
  const out: Block[] = [];
  for (const tk of tokens) {
    switch (tk.type) {
      case "paragraph": {
        const text = (tk as Tokens.Paragraph).text;
        // Plain-text replies: treat "1) foo" lines inside a paragraph as a list.
        const lines = text.split("\n");
        if (lines.length >= 3 && lines.every((l) => /^\s*(\d+[.)]|[-•*])\s+/.test(l))) {
          const ordered = /^\s*\d/.test(lines[0]);
          out.push({ t: ordered ? "ol" : "ul", items: lines.map((l) => inline(l.replace(/^\s*(\d+[.)]|[-•*])\s+/, ""))) });
        } else out.push({ t: "p", html: inline(text) });
        break;
      }
      case "heading":
        out.push({ t: "h", level: (tk as Tokens.Heading).depth, html: inline((tk as Tokens.Heading).text) });
        break;
      case "list": {
        const l = tk as Tokens.List;
        out.push({ t: l.ordered ? "ol" : "ul", items: l.items.map((i) => inline(listItemText(i))) });
        break;
      }
      case "blockquote":
        out.push({ t: "quote", html: inline((tk as Tokens.Blockquote).text.replace(/\n+/g, " ")) });
        break;
      case "code":
        out.push({ t: "code", lang: (tk as Tokens.Code).lang ?? "", code: (tk as Tokens.Code).text });
        break;
      case "table": {
        const tb = tk as Tokens.Table;
        out.push({ t: "table", head: tb.header.map((c) => inline(c.text)), rows: tb.rows.map((r) => r.map((c) => inline(c.text))) });
        break;
      }
      case "hr":
        out.push({ t: "hr" });
        break;
      case "html":
        if (plain((tk as Tokens.HTML).text)) out.push({ t: "p", html: inline(plain((tk as Tokens.HTML).text)) });
        break;
      case "text":
        if ((tk as Tokens.Text).text.trim()) out.push({ t: "p", html: inline((tk as Tokens.Text).text) });
        break;
    }
  }
  return out;
}

// ---------- sentence + word helpers ----------

export function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    // Not after titles and abbreviations: "Dr. Doom", "Robert Downey Jr. And…", "the U.S. Senate".
    .split(/(?<=[.!?])(?<!\b(?:Dr|Mr|Mrs|Ms|Jr|Sr|St|Prof|Gen|Gov|Sen|Rep|vs|No|Inc|Co|Ltd|Mt|Ft|U\.S|U\.K|e\.g|i\.e|a\.m|p\.m)\.)\s+(?=[A-Z"“'(\d])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const STOP = new Set(
  `a about above after again against all also am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further get gets getting got had hadn't has hasn't have haven't having he her here hers herself him himself his how i if in into is isn't it it's its itself just let's like make makes made many may me might more most much must my myself need no nor not now of off on once one only or other ought our ours ourselves out over own really same she should shouldn't so some such than that that's the their theirs them themselves then there there's these they they're this those through to too under until up us use used using very want was wasn't way we were weren't what what's when where which while who whom why will with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves well even still every thing things lot lots good great best better time first second third next last day new know see take try keep around back here's try usually often something anything everything someone always never maybe sure quite rather though although however actually basically simply probably definitely want going go goes went come comes per via etc yes okay kind sort part bit able`.split(
    /\s+/,
  ),
);

function keywords(text: string, headlineish: string): string[] {
  const counts = new Map<string, number>();
  const proper = new Map<string, number>();
  const words = text.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]{2,}/g) ?? [];
  words.forEach((w, i) => {
    const lw = w.toLowerCase().replace(/'s$/, "");
    if (STOP.has(lw) || lw.length < 4) return;
    counts.set(lw, (counts.get(lw) ?? 0) + 1);
    // Capitalised mid-sentence words are usually places, people, products: great image queries.
    const prev = words[i - 1];
    if (/^[A-Z]/.test(w) && prev && !/[.!?]$/.test(prev)) proper.set(lw, (proper.get(lw) ?? 0) + 1);
  });
  const head = new Set((headlineish.toLowerCase().match(/[a-z']{4,}/g) ?? []).filter((w) => !STOP.has(w)));
  return [...counts.entries()]
    .map(([w, c]) => [w, c + (head.has(w) ? 4 : 0) + (proper.get(w) ?? 0) * 1.5] as const)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([w]) => w);
}

// ---------- extractors ----------

function splitLead(html: string): Item {
  // "**Title** — body", "**Title:** body", "Title: body"
  const m = html.match(/^\s*<strong>(.+?)<\/strong>\s*[:—–-]?\s*(.*)$/s);
  if (m) return { title: m[1].replace(/[:.]\s*$/, ""), body: m[2].replace(/^[:—–-]\s*/, "") };
  const p = plain(html);
  const c = p.match(/^([^:—–]{2,60})\s*[:—–]\s+(.+)$/s);
  if (c) return { title: c[1], body: c[2] };
  return { title: "", body: html };
}

const YEARISH =
  /^(?:<strong>)?\s*((?:c\.\s*|circa\s+)?\d{3,4}(?:s|\s*(?:BCE?|CE|AD))?(?:\s*[–-]\s*\d{2,4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,4}(?:,\s*\d{4})?|Day\s+\d+|Week\s+\d+|Month\s+\d+|Phase\s+\d+|Year\s+\d+|\d{1,2}:\d{2}\s*(?:am|pm)?|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|Morning|Afternoon|Evening|Night)\b\s*(?:<\/strong>)?\s*[:—–.,-]?\s*(?:<\/strong>)?\s*/i;

function toEvent(head: string, body: string): TimelineEvent | null {
  const m = head.match(YEARISH);
  if (!m) return null;
  const rest = head.slice(m[0].length).replace(/^<\/strong>\s*/, "");
  const lead = splitLead(rest);
  const cap = (x: string) => x.replace(/^(\s*(?:<[^>]+>)?\s*)([a-z])/, (_, a, b) => a + b.toUpperCase());
  return {
    date: m[1].trim(),
    title: cap(lead.title || plain(rest).split(/[.;]/)[0].slice(0, 80)),
    body: cap(body || (lead.title ? lead.body : "")),
  };
}

function findStats(text: string): Stat[] {
  const out: Stat[] = [];
  const seen = new Set<string>();
  const re =
    /((?:[$€£₹]\s?)?\d[\d,]*(?:\.\d+)?\s?(?:%|percent|x\b|×|k\b|K\b|M\b|B\b|million|billion|trillion|hours?|hrs?|minutes?|mins?|days?|years?|weeks?|months?|°[CF]?|kg|km|miles?|mph|calories|kcal|GB|TB|ms))(?:\s+(?:of|in|for|to)?\s*)?([a-zA-Z][^.,;:()\n]{3,48})?/g;
  for (const s of sentences(text)) {
    for (const m of s.matchAll(re)) {
      const value = m[1].trim().replace(/\s?percent/, "%");
      if (seen.has(value) || /^\d{4}$/.test(value)) continue;
      let label = (m[2] ?? "").trim().split(/\s+/).slice(0, 7).join(" ");
      if (label.length < 4) {
        const before = s.slice(0, m.index).trim().split(/\s+/).slice(-6).join(" ");
        label = before;
      }
      if (!label) continue;
      seen.add(value);
      out.push({ value, label: label.replace(/^(and|or|the|a|an)\s+/i, "") });
      if (out.length >= 6) return out;
    }
  }
  return out;
}

const PUNCHY = /\b(never|always|best|worst|most|least|key|secret|matters?|truth|important|actually|real|isn't|don't|won't|not|only|every|nothing|everything|simple|hard|easy|why|because|instead|rather)\b/gi;

function pickPullQuotes(paras: string[], exclude: Set<string>, quotes: string[]): string[] {
  const cands: { s: string; score: number }[] = [];
  paras.forEach((p, pi) => {
    sentences(p).forEach((s) => {
      if (exclude.has(s) || s.length < 40 || s.length > 175) return;
      if (/^(this|it|that|these|they|so|and|but|also)\b/i.test(s)) return;
      if (/[:;]$|\?$|https?:/.test(s)) return;
      let score = (s.match(PUNCHY)?.length ?? 0) * 2;
      score += s.length > 60 && s.length < 140 ? 2 : 0;
      score += /^[A-Z][^,]{20,70}\.$/.test(s) ? 2 : 0; // short, declarative, no commas: aphorisms
      score -= /\d/.test(s) ? 1 : 0;
      score -= pi === 0 ? 1 : 0;
      cands.push({ s, score });
    });
  });
  cands.sort((a, b) => b.score - a.score);
  const picked = [...quotes.map(plain).filter((q) => q.length < 240)];
  for (const c of cands) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => p.includes(c.s) || c.s.includes(p))) picked.push(c.s);
  }
  return picked;
}

const TAKEAWAY_HEAD = /\b(key takeaways?|takeaways?|summary|tl;?dr|bottom line|in short|in summary|conclusion|the short version|quick answer|verdict|recap)\b/i;

// ---------- kind detection ----------

function count(re: RegExp, s: string) {
  return (s.match(re) ?? []).length;
}

function detectKind(
  text: string,
  prompt: string,
  f: { steps: number; items: number; qa: number; timeline: number; table: boolean; code: number; ingredients: number; stats: number; shortLines: number; words: number; days: number; sections: number },
): Kind {
  const t = text.toLowerCase();
  const p = prompt.toLowerCase();
  if (f.words < 110 && f.code === 0 && f.shortLines < 0.6) return "short";
  const s: Record<Kind, number> = {
    essay: 2,
    explainer: 0,
    howto: 0,
    recipe: 0,
    travel: 0,
    comparison: 0,
    list: 0,
    qa: 0,
    code: 0,
    timeline: 0,
    report: 0,
    advice: 0,
    plan: 0,
    profile: 0,
    creative: 0,
    short: 0,
    video: -99,
  };
  s.recipe += (f.ingredients >= 3 ? 7 : 0) + count(/\b(tbsp|tsp|tablespoons?|teaspoons?|cups?|grams?|oven|bake|simmer|preheat|whisk|minced|chopped|sauté|serves|knead|dough|fold in|season)\b/g, t) * 0.8;
  s.recipe += /\b(recipe|cook|bake|make .* (dinner|bread|cake|sauce))\b/.test(p) ? 5 : 0;
  s.travel += count(/\b(itinerary|hotel|flight|neighbou?rhood|museum|temple|shrine|beach|train station|airport|ryokan|hostel|sightseeing|tourist|old town|day trip|guesthouse|bus to|metro)\b/g, t) * 1.2;
  s.travel += f.days >= 2 ? 6 : 0;
  s.travel += /\b(trip|travel|itinerary|visit|vacation|honeymoon|weekend in|days in)\b/.test(p) ? 6 : 0;
  s.howto += (f.steps >= 3 ? 4 : 0) + count(/\b(step \d|install|configure|set up|click|make sure|next,|then,|first,|finally,)\b/g, t) * 0.6;
  s.howto += /^(how (do|can|to|should)|steps to|guide to|walk me through|help me (set|fix|make))/.test(p) ? 5 : 0;
  s.code += f.code * 3 + (f.code >= 2 ? 4 : 0) + count(/\b(function|variable|npm|python|javascript|api|compile|runtime|bug|repo|git)\b/g, t) * 0.3;
  s.comparison += (f.table ? 3 : 0) + count(/\b(vs\.?|versus|compared to|pros|cons|whereas|trade-?offs?|on the other hand|winner)\b/g, t) * 1.2;
  s.comparison += /\b(vs\.?|versus|difference between|compare|which (is|should|one)|better:?|or .+\?)\b/.test(p) ? 6 : 0;
  s.list += (f.items >= 4 ? 5 : f.items >= 3 ? 3 : 0) + count(/\b(recommend|worth (reading|watching|trying)|pick|favorite|must-)\b/g, t);
  s.list += /\b(recommend|suggest|best|top \d+|ideas|list of|books|movies|podcasts|gifts|names for)\b/.test(p) ? 5 : 0;
  s.qa += f.qa >= 3 ? 9 : f.qa * 2;
  s.qa += /\b(faq|interview|questions)\b/.test(p) ? 4 : 0;
  s.timeline += (f.timeline >= 4 && f.days < 2 ? 7 : 0) + count(/\b(1[0-9]{3}|20[0-9]{2})\b/g, t) * 0.5;
  s.timeline += /\b(history|timeline|origins?|evolution|how did .* (start|begin))\b/.test(p) ? 5 : 0;
  s.report += f.stats * 1.2 + count(/\b(findings|analysis|data|survey|study|studies|research|report|market|growth|revenue|quarter|trend|percent|according to)\b/g, t) * 0.8;
  s.report += /\b(summari[sz]e|report|analy[sz]e|research|overview of|state of|brief me|news)\b/.test(p) ? 5 : 0;
  s.advice += count(/\b(feel|feeling|it's okay|it's normal|you're not alone|boundar(y|ies)|anxious|anxiety|grief|lonely|relationship|partner|be kind to yourself|gentle|overwhelm(ed)?|hurt|therapist|self-compassion)\b/g, t) * 1.2;
  s.advice += /^(i feel|i'm feeling|should i|my (boss|partner|friend|mom|dad|husband|wife|girlfriend|boyfriend)|how do i (deal|cope|handle|talk|tell))/.test(p) ? 7 : 0;
  s.plan += count(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|week \d|schedule|routine|workout|sets?|reps|warm-?up|cool-?down|daily|weekly|habit|plan)\b/g, t) * 0.8;
  s.plan += /\b(plan|schedule|routine|workout|study plan|meal plan|roadmap|training)\b/.test(p) ? 6 : 0;
  s.profile += count(/\b(born|grew up|career|died|biography|founded|childhood|legacy|famous for|best known)\b/g, t) * 1.5;
  s.profile += /^(who (is|was|were)|tell me about [A-Z])/.test(prompt) || /^who (is|was)/.test(p) ? 7 : 0;
  s.creative += (f.shortLines > 0.6 ? 9 : 0) + (/\b(write|poem|story|haiku|lyrics|limerick|short fiction|toast|speech)\b/.test(p) ? 6 : 0);
  s.explainer += /^(what (is|are|does|happens)|why|explain|how (does|do .* work)|eli5|what's the deal)/.test(p) ? 6 : 0;
  s.explainer += f.sections >= 3 ? 1.5 : 0;
  s.essay += f.words > 700 && f.sections <= 2 ? 3 : 0;
  // A plan written day-by-day is a plan, not a trip, unless it's about travel.
  if (f.days >= 2 && s.travel < 8) s.plan += 4;
  return (Object.entries(s) as [Kind, number][]).sort((a, b) => b[1] - a[1])[0][0];
}

export const KIND_LABEL: Record<Kind, string> = {
  essay: "The Essay",
  explainer: "Explainer",
  howto: "How-To",
  recipe: "Test Kitchen",
  travel: "Field Guide",
  comparison: "Head to Head",
  list: "The Hit List",
  qa: "Q&A",
  code: "Source",
  timeline: "Chronicle",
  report: "The Briefing",
  advice: "Dear Reader",
  plan: "The Plan",
  profile: "Profile",
  creative: "Fiction & Verse",
  short: "In Brief",
  video: "Watch Notes",
};

function titleCase(s: string): string {
  const small = new Set("a an and as at but by for in of on or the to vs via with".split(" "));
  return s
    .split(/\s+/)
    .map((w, i) => (i > 0 && small.has(w.toLowerCase()) ? w.toLowerCase() : /[A-Z].*[A-Z]/.test(w) ? w : w[0]?.toUpperCase() + w.slice(1)))
    .join(" ");
}

/** "how do i make sourdough bread?" → "How to Make Sourdough Bread" */
export function headlineFromPrompt(prompt: string, kind?: Kind, kw: string[] = []): string {
  const raw = prompt.trim().replace(/\s+/g, " ");
  if (!raw) return "";
  const question = /\?\s*$/.test(raw);
  let p = raw.replace(/[?.!]+$/, "");
  p = p
    .replace(/^(hey|hi|hello|ok|okay|so)[,!]?\s+/i, "")
    .replace(/^(claude|chatgpt|gpt)[,:]?\s+/i, "")
    .replace(/^(can|could|would|will) you (please )?/i, "")
    .replace(/^please\s+/i, "")
    .replace(/^(help me|show me)\s+(how to\s+)?/i, (_, __, b) => (b ? "how to " : ""))
    .replace(/^(tell me|teach me|give me|i want to know|i'd like to know)\s+(about\s+|how to\s+)?/i, (_, __, b) => (b?.trim().toLowerCase() === "how to" ? "how to " : ""))
    .replace(/^how (do|can|should|would) (i|we|you|one)\s+/i, "how to ")
    .replace(/^what('s| is| are) the differences? between (.+?) and (.+)$/i, "$2 vs. $3")
    .replace(/^([Ww]ho|[Ww]hat) (is|was|were|are) (the )?(?=[A-Z])/, "")
    .replace(/^(write|compose|draft) (me )?(a |an )?(short |quick |little )?(poem|story|haiku|song|limerick|essay|toast|speech)( about| on)?\s*/i, "")
    .replace(/^(recommend|suggest|list|name)( me)?( some| a few| the best)?\s+/i, "")
    .replace(/^(what are )?(some|the best|good) (?=\w)/i, (m) => (/best/i.test(m) ? "the best " : ""))
    .replace(/^(summari[sz]e|explain|describe|outline|analy[sz]e|break down|walk me through)( for me)?\s+/i, "")
    .replace(/^(make|create|plan|build|design|put together) (me )?(a |an )?/i, "")
    .replace(/^i (feel|think) (like |that )?(i'm |i am )?/i, "")
    .replace(/\b(for me|please)\b/gi, "")
    .trim();
  // "4 days in Kyoto in autumn, I like food and walking" → keep the first clause.
  const clauses = p.split(/[,;:–—]|\s-\s/).map((c) => c.trim()).filter(Boolean);
  const meaty = clauses.find((c) => c.length >= 12 && !/^(i'm|i am|i've|i have|my|so|and|but)\b/i.test(c)) ?? clauses[0] ?? p;
  if (meaty.length < p.length) p = meaty;
  if (p.length > 56) p = p.split(/\s+(?:and|but|because|so that|which)\s+/i)[0];
  if (p.length > 80) p = p.slice(0, 80).replace(/\s\S*$/, "");
  // Speak to the reader, not as them.
  p = p.replace(/\bmy\b/gi, "your").replace(/\bI'm\b/g, "you're").replace(/\bI\b/g, "you").replace(/\bme\b/gi, "you");
  if (/^(i|you|you're)\b/i.test(p) || p.split(" ").length < 2 || (kind === "qa" && /\bquestions?\b/i.test(p))) {
    const generic = /^(questions?|answers?|things?|ways?|tips?|ideas?|people|time|years?|know)$/i;
    const k = titleCase(kw.find((w) => !generic.test(w)) ?? p);
    if (kind === "qa") return `${k}, Answered`;
    if (kind === "list") return `The ${k} List`;
    if (kind && kind !== "advice") return `On ${k}`;
  }
  const keepQ = question && /^(why|is|are|should|can|does|do|what|which|will)\b/i.test(p);
  return titleCase(p) + (keepQ ? "?" : "");
}

// ---------- the main pass ----------

export function analyze(raw: string, prompt = "", opts: { takeDek?: boolean } = {}): EditorialDoc {
  const takeDek = opts.takeDek ?? true;
  const text = stripChatter(raw);
  const tokens = marked.lexer(text);

  // Headline: a leading h1/h2 wins; otherwise the prompt; otherwise a short first line.
  let headline = "";
  let start = 0;
  const firstReal = tokens.findIndex((t) => t.type !== "space");
  const first = tokens[firstReal];
  const topHeads = tokens.filter((t) => t.type === "heading" && (t as Tokens.Heading).depth <= 2).length;
  const generic = (t: string) => TAKEAWAY_HEAD.test(t) || /^(overview|introduction|intro|background|the answer|answer)$/i.test(t.trim());
  if (
    first?.type === "heading" &&
    ((first as Tokens.Heading).depth === 1 || ((first as Tokens.Heading).depth === 2 && topHeads === 1)) &&
    !generic(plain((first as Tokens.Heading).text))
  ) {
    headline = plain(inline((first as Tokens.Heading).text));
    start = firstReal + 1;
  } else if (first?.type === "paragraph") {
    const line = (first as Tokens.Paragraph).text.split("\n")[0];
    const bold = line.match(/^\*\*(.{6,90})\*\*$/);
    if (bold) {
      headline = bold[1];
      start = firstReal + 1;
    }
  }
  const body = tokens.slice(start);

  // Sections: split on the shallowest heading level that remains.
  const levels = body.filter((t) => t.type === "heading").map((t) => (t as Tokens.Heading).depth);
  const splitAt = levels.length ? Math.min(...levels) : 99;
  const sections: Section[] = [];
  let cur: { heading: string; toks: Token[] } = { heading: "", toks: [] };
  for (const tk of body) {
    if (tk.type === "heading" && (tk as Tokens.Heading).depth === splitAt) {
      if (cur.heading || cur.toks.some((t) => t.type !== "space")) sections.push({ heading: cur.heading, blocks: toBlocks(cur.toks) });
      cur = { heading: inline((tk as Tokens.Heading).text), toks: [] };
    } else cur.toks.push(tk);
  }
  if (cur.heading || cur.toks.length) sections.push({ heading: cur.heading, blocks: toBlocks(cur.toks) });

  // Lines that are short and unpunctuated → verse.
  const rawLines = text.split("\n").map((l) => l.trim()).filter((l) => l && !/^#/.test(l));
  const shortLines = rawLines.length >= 6 ? rawLines.filter((l) => l.length < 60 && !/^[-*\d]/.test(l)).length / rawLines.length : 0;

  // Dek: the opening paragraph, if it's an intro rather than content. (Never a poem's first stanza.)
  let dek = "";
  const lead = sections[0];
  if (takeDek && shortLines <= 0.6 && lead && !lead.heading && lead.blocks[0]?.t === "p") {
    const p = lead.blocks[0] as { t: "p"; html: string };
    const txt = plain(p.html);
    const ss = sentences(txt);
    if (txt.length <= 260) {
      dek = txt;
      lead.blocks.shift();
    } else if (ss[0] && ss[0].length < 230) {
      dek = ss[0];
      if (ss.length > 1 && dek.length + ss[1].length < 230) dek += " " + ss[1];
      // Leave the paragraph intact but drop the dek sentences from the top.
      const keep = ss.slice(dek === ss[0] ? 1 : 2).join(" ");
      p.html = inline(keep);
    }
  }
  // "## The short answer" up top is really the standfirst.
  if (takeDek && !dek && lead && lead.heading && /short (answer|version)|tl;?dr|in short|quick answer|bottom line/i.test(plain(lead.heading)) && lead.blocks[0]?.t === "p") {
    const txt = plain((lead.blocks[0] as { html: string }).html);
    if (txt.length < 320) {
      dek = txt;
      lead.blocks.shift();
      if (!lead.blocks.length) sections.shift();
    }
  }
  if (!headline && !prompt.trim()) {
    const firstP = sections.flatMap((s) => s.blocks).find((b) => b.t === "p") as { html: string } | undefined;
    const s0 = sentences(dek || plain(firstP?.html ?? ""))[0] ?? "";
    headline = s0.length <= 70 ? s0.replace(/[.:]$/, "") : "";
  }
  const sectionsClean = sections.filter((s) => s.heading || s.blocks.length);

  // Gather text for the detectors.
  const allBlocks = sectionsClean.flatMap((s) => s.blocks);
  const paras = allBlocks.filter((b) => b.t === "p").map((b) => plain((b as { html: string }).html));
  const fullPlain = [dek, ...sectionsClean.flatMap((s) => [plain(s.heading), ...s.blocks.map(blockPlain)])].join("\n");
  const words = (fullPlain.match(/\S+/g) ?? []).length;

  // Steps: the longest ordered list, or "Step N" headings.
  const ols = allBlocks.filter((b) => b.t === "ol") as { items: string[] }[];
  let steps: Item[] = [];
  const longestOl = ols.sort((a, b) => b.items.length - a.items.length)[0];
  const stepSections = sectionsClean.filter((s) => /^(step\s*\d+|\d+[.)]\s)/i.test(plain(s.heading)));
  if (stepSections.length >= 3) {
    steps = stepSections.map((s) => ({
      title: s.heading.replace(/^(step\s*\d+\s*[:.—–-]?\s*|\d+[.)]\s*)/i, ""),
      body: s.blocks.filter((b) => b.t === "p").map((b) => (b as { html: string }).html).join(" "),
    }));
  } else if (longestOl && longestOl.items.length >= 3) steps = longestOl.items.map(splitLead);

  // Items: bulleted entries with bold leads, or numbered sub-sections.
  let items: Item[] = [];
  for (const b of allBlocks) {
    if ((b.t === "ul" || b.t === "ol") && b.items.length >= 3) {
      const leads = b.items.map(splitLead);
      if (leads.filter((l) => l.title).length >= Math.ceil(b.items.length * 0.6) && leads.length > items.length) items = leads;
    }
  }
  if (items.length < 3) {
    const subs = sectionsClean.filter((s) => s.heading);
    if (subs.length >= 3)
      items = subs.map((s) => ({
        title: s.heading.replace(/^\d+[.)]\s*/, ""),
        body: s.blocks.filter((b) => b.t === "p").map((b) => (b as { html: string }).html).slice(0, 2).join(" ") || listPreview(s.blocks),
      }));
  }

  // Q&A
  const qa: { q: string; a: string }[] = [];
  sectionsClean.forEach((s) => {
    if (/\?\s*$/.test(plain(s.heading))) qa.push({ q: s.heading, a: s.blocks.map(blockHtml).join(" ") });
  });
  allBlocks.forEach((b, i) => {
    if (b.t !== "p") return;
    const m = b.html.match(/^\s*(?:<strong>)?\s*Q[:.]\s*(?:<\/strong>)?\s*(.+)$/s);
    if (m) {
      const next = allBlocks[i + 1];
      const inl = m[1].split(/\s*(?:<strong>)?\s*A[:.]\s*(?:<\/strong>)?\s*/);
      if (inl.length > 1) qa.push({ q: inl[0], a: inl.slice(1).join(" ") });
      else if (next?.t === "p") qa.push({ q: m[1], a: next.html.replace(/^\s*(?:<strong>)?\s*A[:.]\s*(?:<\/strong>)?\s*/, "") });
    } else if (/\?\s*(<\/strong>)?\s*$/.test(b.html) && /^\s*<strong>/.test(b.html) && allBlocks[i + 1]?.t === "p") {
      qa.push({ q: b.html, a: (allBlocks[i + 1] as { html: string }).html });
    }
  });

  // Timeline: dated headings or dated list entries.
  let timeline: TimelineEvent[] = sectionsClean
    .map((s) => toEvent(s.heading, s.blocks.map(blockHtml).join(" ")))
    .filter(Boolean) as TimelineEvent[];
  if (timeline.length < 3) {
    for (const b of allBlocks) {
      if (b.t === "ul" || b.t === "ol") {
        const ev = b.items.map((i) => toEvent(i, "")).filter(Boolean) as TimelineEvent[];
        if (ev.length >= 3 && ev.length > timeline.length) timeline = ev;
      }
    }
  }
  if (timeline.length < 3) {
    const ev = allBlocks.filter((b) => b.t === "p").map((b) => toEvent((b as { html: string }).html, "")).filter(Boolean) as TimelineEvent[];
    if (ev.length >= 3) timeline = ev;
  }
  const days = timeline.filter((e) => /^day\s+\d/i.test(e.date)).length;

  // Ingredients: a list sitting under an "ingredients" heading or full of measures.
  let ingredients: string[] = [];
  sectionsClean.forEach((s) => {
    if (/ingredient|you'll need|you will need|shopping list/i.test(plain(s.heading))) {
      s.blocks.forEach((b) => (b.t === "ul" || b.t === "ol") && (ingredients = ingredients.concat(b.items)));
    }
  });
  if (!ingredients.length) {
    allBlocks.forEach((b, i) => {
      if (b.t !== "ul") return;
      const prev = allBlocks[i - 1];
      const measured = b.items.filter((x) => /\b(\d+|½|¼|¾|a pinch|to taste)\b.*?\b(cups?|tbsp|tsp|g|grams?|ml|oz|cloves?|pinch|handful|lbs?|pounds?|large|small|medium|to taste)\b/i.test(plain(x))).length;
      if ((prev && /ingredient/i.test(blockPlain(prev))) || measured >= Math.max(3, b.items.length * 0.5)) ingredients = b.items;
    });
  }

  // Table, code
  const tableB = allBlocks.find((b) => b.t === "table") as { head: string[]; rows: string[][] } | undefined;
  const code = allBlocks.filter((b) => b.t === "code") as { lang: string; code: string }[];

  // Takeaways: a list under a summary heading, else bolded sentences.
  let takeaways: string[] = [];
  sectionsClean.forEach((s) => {
    if (TAKEAWAY_HEAD.test(plain(s.heading))) {
      s.blocks.forEach((b) => {
        if (b.t === "ul" || b.t === "ol") takeaways = takeaways.concat(b.items);
        else if (b.t === "p" && !takeaways.length) takeaways = sentences(plain(b.html)).slice(0, 3);
      });
    }
  });
  allBlocks.forEach((b) => {
    if (b.t === "p" && /^(<strong>)?(bottom line|tl;?dr|in short|the short answer|short answer)[:.]?/i.test(b.html)) takeaways.unshift(plain(b.html));
  });
  if (!takeaways.length) {
    const bolds = allBlocks.flatMap((b) => (b.t === "p" ? [...b.html.matchAll(/<strong>([^<]{12,120})<\/strong>/g)].map((m) => m[1]) : []));
    if (bolds.length >= 2) takeaways = bolds.slice(0, 4);
  }

  const stats = findStats(fullPlain);
  const quotes = allBlocks.filter((b) => b.t === "quote").map((b) => (b as { html: string }).html);
  const pullQuotes = pickPullQuotes(paras, new Set(sentences(dek)), quotes);


  const kind = detectKind(fullPlain, prompt, {
    steps: steps.length,
    items: items.length,
    qa: qa.length,
    timeline: timeline.length,
    table: !!tableB,
    code: code.length,
    ingredients: ingredients.length,
    stats: stats.length,
    shortLines,
    words,
    days,
    sections: sectionsClean.filter((s) => s.heading).length,
  });

  // Verse keeps its line breaks.
  if (kind === "creative") sectionsClean.forEach((s) => s.blocks.forEach((b) => b.t === "p" && (b.html = b.html.replace(/\n/g, "<br>"))));

  const kw = keywords(fullPlain, headline + " " + prompt);
  if (!headline) headline = headlineFromPrompt(prompt, kind, kw);
  if (!headline) headline = kw.length ? titleCase(`${KIND_LABEL[kind] === "The Essay" ? "On" : "A Note on"} ${kw.slice(0, 2).join(" & ")}`) : "Untitled";

  const meta: Stat[] = [{ value: `${Math.max(1, Math.round(words / 230))} min`, label: "read" }];
  const serves = fullPlain.match(/\bserves\s+(\d+(?:[–-]\d+)?)/i);
  if (serves) meta.push({ value: serves[1], label: "servings" });
  for (const m of fullPlain.matchAll(/\b(prep|active|total|cook|bake|rest)(?:\s+time)?:?\s*(\d+\s*(?:–\s*\d+\s*)?(?:min(?:ute)?s?|hours?|hrs?))/gi)) {
    if (meta.length < 4 && !meta.some((x) => x.label === m[1].toLowerCase())) meta.push({ value: m[2], label: m[1].toLowerCase() });
  }
  if (days) meta.push({ value: String(days), label: days === 1 ? "day" : "days" });

  const doc: EditorialDoc = {
    kind,
    kicker: KIND_LABEL[kind],
    headline,
    dek,
    byline: "Edited by Masthead",
    sections: sectionsClean,
    pullQuotes,
    stats,
    keywords: kw,
    imageQueries: imageQueries(kw, headline),
    steps,
    ingredients,
    items,
    qa,
    timeline,
    table: tableB ? { head: tableB.head, rows: tableB.rows } : null,
    code,
    takeaways: takeaways.slice(0, 5),
    meta,
    wordCount: words,
    source: "offline",
  };
  // Summaries of videos cite timecodes all through: give them their own shape.
  if (countGroups(text) >= 3) return asVideo(doc, tokens, text, prompt, takeDek, !!headline && !!start);
  return doc;
}

export function blockPlain(b: Block): string {
  switch (b.t) {
    case "p":
    case "h":
    case "quote":
      return plain(b.html);
    case "ul":
    case "ol":
      return b.items.map(plain).join("\n");
    case "code":
      return "";
    case "table":
      return [b.head, ...b.rows].map((r) => r.map(plain).join(" ")).join("\n");
    default:
      return "";
  }
}

function blockHtml(b: Block): string {
  if (b.t === "p" || b.t === "quote" || b.t === "h") return b.html;
  if (b.t === "ul" || b.t === "ol") return b.items.join("; ");
  return "";
}

function listPreview(blocks: Block[]): string {
  const l = blocks.find((b) => b.t === "ul" || b.t === "ol") as { items: string[] } | undefined;
  return l ? l.items.slice(0, 3).join(" · ") : "";
}

function imageQueries(kw: string[], headline: string): string[] {
  const h = (headline.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP.has(w));
  const base = h.length ? h.slice(0, 2).join(" ") : kw.slice(0, 2).join(" ");
  const qs = [base, ...kw.slice(0, 10)];
  return [...new Set(qs.filter(Boolean))];
}

// ---------- video summaries ----------

const VIDEO_LABEL: Record<VideoType, string> = {
  interview: "In Conversation",
  talkshow: "Late Night",
  performance: "Live",
  lessons: "The Lessons",
  breakdown: "Scene Study",
  tour: "At Home",
  profile: "Profile",
  explainer: "Explainer",
};

function videoType(lead: string, all: string): VideoType {
  const t = lead.toLowerCase();
  const a = all.toLowerCase();
  if (/tiny desk|\bperforms?\b|\bconcert\b/.test(t) || /\bset ?list\b/.test(a)) return "performance";
  if (/\b(home|house|apartment) tour\b|\btour of (her|his|their|the) /.test(t)) return "tour";
  if (/breaks down a scene|\bscene from\b|\bdirector\b/.test(t)) return "breakdown";
  if (/\bprofile\b/.test(t)) return "profile";
  if (/kimmel|fallon|colbert|hot ones|late night|tonight show|co-stars|kitchen studio|\bstars\b/.test(t)) return "talkshow";
  if (/\b(advice|lessons|tips|introduces|workflow|argues|strategies|habits|rules)\b/.test(t)) return "lessons";
  if (/\b(explains|breaks down|concepts|year-in-review|tests|hands-on|reviews?)\b/.test(t)) return "explainer";
  return "interview";
}

/** "Jimmy Kimmel welcomes X and Y to promote Z, covering…" → "Jimmy Kimmel Welcomes X and Y" */
export function headlineFromLead(lead: string): string {
  let h = sentences(stripTimes(lead).replace(/\s+/g, " ").trim())[0] ?? "";
  h = h
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*[—–]\s*[^—–]+?\s*[—–]\s*/g, " ")
    .replace(/^in (this|the|a|an) [^,]{3,90},\s*/i, "")
    .replace(/^(the|this) (video|episode|talk|clip|segment|lecture|conversation) (breaks down|explains|covers|explores|walks through|looks at)\s+/i, "")
    .replace(/^speaker\s+(?=[A-Z])/, "")
    .replace(/[.!]$/, "")
    .trim();
  const MAX = 80;
  const cut = (re: RegExp) => {
    if (h.length <= MAX) return;
    const m = re.exec(h);
    if (m && m.index >= 25) h = h.slice(0, m.index);
  };
  cut(/,\s+(?:a|an|covering|featuring|emphasizing|explaining|breaking down|backed by|designed with|showing|highlighting|including|where|which|who)\s/i);
  cut(/\s(?:to promote|to share|to compete|to raise|for a few|about|over a|while|backed by|drawn from|inspired by|alongside|with)\s/i);
  if (h.length > MAX) {
    const m = h.match(/^.{3,60}?\s(?:argues|says|explains|believes|contends|suggests)\s(that|why|how)\s(.+)$/i);
    if (m) h = (m[1].toLowerCase() === "that" ? "" : m[1] + " ") + m[2];
  }
  cut(/,\s(?!\d)/);
  h = h.trim();
  return h ? titleCase(h[0].toUpperCase() + h.slice(1)) : "";
}

function videoSource(lead: string): string {
  const m =
    lead.match(/\bepisode of \*?([^,*(]+?)\*?(?:,|\s\(|$)/i) ??
    lead.match(/^in (?:this|the) (?:\w+ annual )?\*?([A-Z0-9][^,*]{2,40}?)\*? (?:profile|segment|special|interview)\b/i) ??
    lead.match(/\b(Tiny Desk|Hot Ones|60 Minutes)\b/);
  return m ? m[1].trim() : "";
}

function asVideo(doc: EditorialDoc, tokens: Token[], text: string, prompt: string, takeDek: boolean, hadHeadline: boolean): EditorialDoc {
  // Lead: the opening paragraph(s) before the first list or heading.
  let leadMd = "";
  let group = "";
  const chapters: Chapter[] = [];
  const firstList = tokens.findIndex((t) => t.type === "list" || t.type === "heading");
  const titleRe = new RegExp(String.raw`^(\*\*[^*]+\*\*)` + groupRe().source.replace(/^\\s\*/, String.raw`\s*`) + String.raw`\s*:?\s*`);
  const addItem = (md: string) => {
    const ranges: Range[] = allRanges(md);
    // A title's own timecodes and the trailing ones belong to the chapter, not the prose.
    const tail: Range[] = [];
    let m = md.replace(titleRe, (all, t) => (tail.push(...allRanges(all)), `${t}: `));
    m = m.replace(new RegExp(groupRe().source + String.raw`\s*([.;]?)\s*$`), (all, _g, end) => (tail.push(...allRanges(all)), end));
    const it = splitLead(inline(m.trim()));
    chapters.push({ title: it.title, body: it.body, group, ranges, tail, start: ranges.length ? Math.min(...ranges.map((r) => r[0])) : -1 });
  };
  tokens.forEach((tk, i) => {
    if (tk.type === "paragraph") {
      const p = tk as Tokens.Paragraph;
      if (/^\*\*[^*]+\*\*:?\s*$/.test(p.text.trim())) group = inline(p.text.replace(/[:*\s]+$/, "").replace(/^\*\*/, ""));
      else if (i < firstList || firstList < 0) leadMd += (leadMd ? " " : "") + p.text;
      else addItem(p.text);
    } else if (tk.type === "heading") group = inline((tk as Tokens.Heading).text);
    else if (tk.type === "list") (tk as Tokens.List).items.forEach((li) => addItem(li.text.split("\n")[0]));
  });
  if (!chapters.length) return doc;

  const leadPlain = plain(inline(leadMd));
  const allR = allRanges(text);
  const duration = Math.max(60, ...allR.map((r) => r[1]));
  // Chapters without a timecode inherit their neighbour's place.
  chapters.forEach((c, i) => c.start < 0 && (c.start = i ? chapters[i - 1].start : 0));

  const TITLE_WORDS =
    /\b(war|times|committee|extravaganza|avengers|holiday|sunrise|essentials|park|fields|fair|applications|initiative|deepmind|labs|bible|stone|doomsday|podcast|show|night|studio|kitchen|messiah|part|series|concert|desk|news|club|museum|books?|records|festival|university|institute|foundation|company|google|openai|anthropic|enough|edge|minutes|ones|bomb|dab|sauce)\b/i;
  const cast = [...new Set([...text.matchAll(/(?<![*\w])\*([A-Z][^*:\n]{2,40}?)\*(?!\*)/g)].map((m) => m[1].trim()))]
    .filter((n) => /^[A-Z][\w'.-]*(?:\s(?:[A-Z][\w'.-]*|de|da|van|von)){1,3}$/.test(n) && !TITLE_WORDS.test(n) && !/^The\s/.test(n))
    .slice(0, 10);
  const leadAt = leadMd ? text.indexOf(leadMd) : -1;
  const chapterMd = leadAt >= 0 ? text.slice(leadAt + leadMd.length) : text;
  const tracks = [...chapterMd.matchAll(new RegExp(String.raw`"([^"]{2,50}?),?"[^"()]{0,40}?` + groupRe().source.replace(/^\\s\*/, ""), "g"))].map((m) => ({
    title: m[1],
    ranges: allRanges(`(${m[2]})`),
  }));

  const firstBody = plain(chapters[0].body);
  const type = videoType(leadPlain || firstBody, text);
  if (type !== "performance") tracks.length = 0;
  const video: VideoInfo = {
    type,
    chapters,
    leadRanges: allRanges(leadMd),
    duration,
    cast,
    tracks,
    source: videoSource(leadMd),
    lead: leadPlain,
  };

  const headline = hadHeadline ? doc.headline : prompt.trim() ? doc.headline : headlineFromLead(leadPlain || firstBody) || doc.headline;
  const sections = chapters.map((c) => ({ heading: c.title, blocks: [{ t: "p" as const, html: c.body }] }));
  const chapterPlain = chapters.map((c) => plain(c.body));
  const dek = takeDek ? deckAfter(headline, leadPlain) : doc.dek;
  return {
    ...doc,
    kind: "video",
    kicker: VIDEO_LABEL[type],
    headline,
    dek,
    sections,
    items: chapters.map((c) => ({ title: c.title, body: c.body })),
    steps: [],
    qa: [],
    timeline: chapters.map((c) => ({ date: fmtClock(c.start), title: c.title, body: c.body })),
    pullQuotes: pickPullQuotes(chapterPlain, new Set(sentences(dek)), []),
    takeaways: [],
    meta: [{ value: `${Math.round(duration / 60)} min`, label: "video" }],
    video,
  };
}

function fmtClock(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.round(s % 60)).padStart(2, "0")}`;
}

/** The lead minus the words the headline already says: "…Glasses for a few weeks and…" → "For a few weeks and…". */
function deckAfter(headline: string, lead: string): string {
  const words = headline.split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length < 3) return lead;
  const m = new RegExp(words.join("[\\s\\W]+"), "i").exec(lead);
  if (!m) return lead;
  let rest = lead
    .slice(m.index + m[0].length)
    .replace(/^\s*\([^)]*\)/, "")
    .replace(/^[\s,;:.—–-]+/, "")
    .replace(/^and\s+/i, "");
  if (rest.length < 30) return "";
  rest = rest[0].toUpperCase() + rest.slice(1);
  return /[.!?]$/.test(rest) ? rest : rest + ".";
}
