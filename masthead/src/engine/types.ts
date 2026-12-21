// The editorial document: the one shape every template renders from.
// The offline analyzer and the optional Claude pass both produce it.

export type Block =
  | { t: "p"; html: string }
  | { t: "h"; level: number; html: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "quote"; html: string }
  | { t: "code"; lang: string; code: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "hr" };

export interface Section {
  heading: string; // inline html, may be ""
  blocks: Block[];
}

export type Kind =
  | "essay"
  | "explainer"
  | "howto"
  | "recipe"
  | "travel"
  | "comparison"
  | "list"
  | "qa"
  | "code"
  | "timeline"
  | "report"
  | "advice"
  | "plan"
  | "profile"
  | "creative"
  | "short"
  | "video";

export interface Item {
  title: string; // inline html
  body: string; // inline html
}

export interface Stat {
  value: string;
  label: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  body: string;
}

/** A chapter of a video summary: one bullet, with the timecodes it cites. */
export interface Chapter {
  title: string; // inline html
  body: string; // inline html; inner timecodes are chips
  group: string; // the heading it sat under, if any
  ranges: [number, number][]; // every timecode the chapter cites
  tail: [number, number][]; // the ones not already shown inline in the body
  start: number; // seconds
}

export type VideoType = "interview" | "talkshow" | "performance" | "lessons" | "breakdown" | "tour" | "profile" | "explainer";

export interface VideoInfo {
  type: VideoType;
  chapters: Chapter[];
  leadRanges: [number, number][];
  duration: number; // seconds, from the latest timecode
  cast: string[]; // names and titles set in italics
  tracks: { title: string; ranges: [number, number][] }[]; // songs, for performances
  source: string; // "60 Minutes", "Tiny Desk"… when the summary names it
  lead: string; // the opening sentence(s), plain
}

export interface EditorialDoc {
  kind: Kind;
  kicker: string;
  headline: string;
  dek: string;
  byline: string;
  sections: Section[];
  pullQuotes: string[];
  stats: Stat[];
  keywords: string[];
  imageQueries: string[];
  steps: Item[];
  ingredients: string[];
  items: Item[];
  qa: { q: string; a: string }[];
  timeline: TimelineEvent[];
  table: { head: string[]; rows: string[][] } | null;
  code: { lang: string; code: string }[];
  takeaways: string[];
  meta: Stat[];
  wordCount: number;
  source: "offline" | "claude";
  video?: VideoInfo;
}

export interface TemplateProps {
  doc: EditorialDoc;
}

export interface TemplateDef {
  id: string;
  name: string;
  tagline: string;
  inspiredBy: string;
  bestFor: Kind[];
  swatch: [string, string, string];
  component: (p: TemplateProps) => React.ReactElement;
}
