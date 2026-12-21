import type { Kind, TemplateDef } from "../engine/types";
import Cover from "./t/cover";
import Feature from "./t/feature";
import Broadsheet from "./t/broadsheet";
import Guide from "./t/guide";
import Kitchen from "./t/kitchen";
import Manual from "./t/manual";
import Versus from "./t/versus";
import HitList from "./t/hitlist";
import Interview from "./t/interview";
import Terminal from "./t/terminal";
import Chronicle from "./t/chronicle";
import Riso from "./t/riso";
import Folio from "./t/folio";
import Letters from "./t/letters";
import Planner from "./t/planner";
import Poster from "./t/poster";

// bestFor is ranked: a template listed first for a kind is the Auto pick for it.
export const TEMPLATES: TemplateDef[] = [
  { id: "feature", name: "The Feature", tagline: "Long-form opener, giant image-filled initial, three columns", inspiredBy: "Latitudes, The Beatles spread", bestFor: ["video", "essay", "explainer", "profile", "creative"], swatch: ["#1d1a16", "#f7f3ea", "#b5482b"], component: Feature },
  { id: "cover", name: "Cover Story", tagline: "Glossy cover with coverlines, then the opener", inspiredBy: "Vogue, Velvet", bestFor: ["profile", "essay", "explainer"], swatch: ["#0d0d0d", "#f4f1ec", "#c8102e"], component: Cover },
  { id: "guide", name: "Field Guide", tagline: "Yellow travel-guide grid, a numbered page per stop", inspiredBy: "Museum & travel guide spreads", bestFor: ["travel", "plan"], swatch: ["#141414", "#fbfaf4", "#f7d43c"], component: Guide },
  { id: "kitchen", name: "Test Kitchen", tagline: "Recipe card: ingredients rail, big numbered steps", inspiredBy: "Food magazine recipe pages", bestFor: ["recipe"], swatch: ["#2a1a12", "#f6ecdc", "#d9442b"], component: Kitchen },
  { id: "manual", name: "The Manual", tagline: "Swiss grid with giant step numerals", inspiredBy: "Blind Barber spread, Swiss style", bestFor: ["video", "howto", "list", "plan"], swatch: ["#111111", "#ffffff", "#ff4f12"], component: Manual },
  { id: "versus", name: "Head to Head", tagline: "Split-colour spread, scorecard, verdict", inspiredBy: "Sports & tech showdown pages", bestFor: ["comparison"], swatch: ["#2f3cff", "#ffe234", "#ff3b2f"], component: Versus },
  { id: "hitlist", name: "The Hit List", tagline: "Dense pop-culture grid of numbered picks", inspiredBy: "Entertainment Weekly", bestFor: ["video", "list"], swatch: ["#111111", "#ffd400", "#e4002b"], component: HitList },
  { id: "interview", name: "Q&A", tagline: "Burgundy call-and-response with a giant ampersand", inspiredBy: "Editorial Q&A pages", bestFor: ["qa"], swatch: ["#7b1e26", "#f3ece1", "#2b0f12"], component: Interview },
  { id: "terminal", name: "Source", tagline: "Dark tech zine where the code is the hero", inspiredBy: "Dev zines, terminal UIs", bestFor: ["code"], swatch: ["#0d0f13", "#b6ff3b", "#58a6ff"], component: Terminal },
  { id: "chronicle", name: "Chronicle", tagline: "Archival timeline with big dates down a spine", inspiredBy: "History features, museum walls", bestFor: ["video", "timeline", "profile"], swatch: ["#2a2118", "#efe5d2", "#8c3b1f"], component: Chronicle },
  { id: "broadsheet", name: "The Dispatch", tagline: "Broadsheet front page with bottom line & numbers", inspiredBy: "Newspaper front pages", bestFor: ["video", "report", "explainer", "essay"], swatch: ["#121212", "#f6f3ec", "#777777"], component: Broadsheet },
  { id: "folio", name: "Folio", tagline: "Red Swiss grid with oversized numbers", inspiredBy: "Folio, Sumario, Info-Detox", bestFor: ["report", "comparison"], swatch: ["#d7261e", "#ffffff", "#111111"], component: Folio },
  { id: "letters", name: "Dear Reader", tagline: "Soft advice column with handwritten asides", inspiredBy: "The Poetry of Place", bestFor: ["advice", "creative"], swatch: ["#3a2e27", "#f1e8dc", "#b5654a"], component: Letters },
  { id: "riso", name: "Riso Zine", tagline: "Pink-and-blue risograph collage, ransom-note title", inspiredBy: "Risograph posters, Don't Blink", bestFor: ["creative", "list", "short"], swatch: ["#ff48b0", "#f5f0e6", "#0078bf"], component: Riso },
  { id: "planner", name: "The Planner", tagline: "Grid-paper agenda with sticky-note cards", inspiredBy: "Bullet journals, workshop boards", bestFor: ["plan", "howto"], swatch: ["#1c1c28", "#ffd84d", "#4b3cff"], component: Planner },
  { id: "poster", name: "Poster", tagline: "One huge idea, for short answers", inspiredBy: "The Edge, Where Are You Going?", bestFor: ["short"], swatch: ["#1f1a14", "#f4e6d0", "#f26a1b"], component: Poster },
];

export function recommend(kind: Kind): TemplateDef[] {
  const hits = TEMPLATES.filter((t) => t.bestFor.includes(kind)).sort((a, b) => a.bestFor.indexOf(kind) - b.bestFor.indexOf(kind));
  return hits.length ? hits : TEMPLATES.slice(0, 2);
}

export const byId = (id: string) => TEMPLATES.find((t) => t.id === id);
