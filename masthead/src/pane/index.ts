import type { ComponentType } from "react";
import type { EditorialDoc, VideoType } from "../engine/types";
import { Conversation, LateNight, Lessons, Rundown, Scene, Setlist, Spotlight, Tour } from "./layouts";
import { Contents, Cover, Folio, Latitude, Numerals, Planner, Riso, Velvet } from "./layouts2";
import "./pane.css";
import "./pane2.css";

export interface PaneLayout {
  id: string;
  name: string;
  tagline: string;
  swatch: [string, string, string];
  component: ComponentType<{ doc: EditorialDoc }>;
}

export const PANE_LAYOUTS: PaneLayout[] = [
  { id: "rundown", name: "Rundown", tagline: "Explainers and reviews: numbered segments, red and black", swatch: ["#111", "#fff", "#e8321e"], component: Rundown },
  { id: "convo", name: "Conversation", tagline: "Interviews: burgundy serif, a pull quote", swatch: ["#6e1a24", "#f3ece1", "#2b0f12"], component: Conversation },
  { id: "late", name: "Late Night", tagline: "Talk shows: pop yellow, names as stickers", swatch: ["#ffd400", "#111", "#e4002b"], component: LateNight },
  { id: "lessons", name: "Lessons", tagline: "Advice and how-tos: giant numerals", swatch: ["#fff", "#111", "#ff4f12"], component: Lessons },
  { id: "setlist", name: "Setlist", tagline: "Performances: an album's track list", swatch: ["#151413", "#efe6d6", "#ff6a3d"], component: Setlist },
  { id: "scene", name: "Scene Study", tagline: "Film breakdowns: timecodes down a spine", swatch: ["#e9dcc3", "#2a1c10", "#a8461d"], component: Scene },
  { id: "tour", name: "House Tour", tagline: "Tours: room by room, an index of names", swatch: ["#f2ede3", "#24402f", "#c4663c"], component: Tour },
  { id: "spot", name: "Spotlight", tagline: "Profiles: the name set huge", swatch: ["#0c0c0c", "#fff", "#d7192d"], component: Spotlight },
  { id: "cover", name: "Cover", tagline: "A fashion cover: Didone masthead, chapters as cover lines", swatch: ["#f6d6d0", "#1a1214", "#b0122b"], component: Cover },
  { id: "riso", name: "Riso Zine", tagline: "Pink and blue overprint, taped labels, marker", swatch: ["#f4f0e6", "#2c4bd8", "#ff48b0"], component: Riso },
  { id: "numerals", name: "Numerals", tagline: "Barber-shop outlined numbers on bottle green", swatch: ["#10302a", "#f1e9d8", "#d9a441"], component: Numerals },
  { id: "toc", name: "Contents", tagline: "A contents page with times for page numbers", swatch: ["#fff", "#111", "#1747ff"], component: Contents },
  { id: "folio", name: "Folio", tagline: "Literary pages: ivory, forest green, a drop cap", swatch: ["#f7f2e7", "#1f2a22", "#2e5b3c"], component: Folio },
  { id: "velvet", name: "Velvet", tagline: "Plum and gold evening pages, roman numerals", swatch: ["#2a0f2e", "#f3e6ef", "#e2b867"], component: Velvet },
  { id: "latitude", name: "Latitude", tagline: "A giant initial behind an airy serif", swatch: ["#e5f0fa", "#0f2540", "#1f6fd1"], component: Latitude },
  { id: "planner", name: "Planner", tagline: "Dotted grid, handwriting, a checkbox per chapter", swatch: ["#fbfaf5", "#222", "#6b4fd8"], component: Planner },
];

/** Several layouts per kind of video, so four interviews don't come out as four copies of one page. */
const BY_TYPE: Record<VideoType, string[]> = {
  explainer: ["rundown", "toc", "folio", "numerals"],
  interview: ["convo", "velvet", "cover", "latitude"],
  talkshow: ["late", "riso", "toc", "cover"],
  lessons: ["lessons", "planner", "latitude", "numerals"],
  performance: ["setlist", "riso", "velvet"],
  breakdown: ["scene", "folio", "toc"],
  tour: ["tour", "folio", "latitude"],
  profile: ["spot", "cover", "velvet"],
};

export interface PanePick {
  layout: PaneLayout;
  /** Which colourway (0 or 1), so a layout used twice still looks different. */
  tone: number;
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const byId = (id: string) => PANE_LAYOUTS.find((l) => l.id === id)!;

function pool(doc: EditorialDoc): string[] {
  if (doc.video) return BY_TYPE[doc.video.type];
  return doc.kind === "howto" || doc.kind === "list" || doc.kind === "plan" ? BY_TYPE.lessons : BY_TYPE.explainer;
}

/** Auto for one text on its own: the kind of video picks a few layouts, the headline picks among them. */
export function autoPane(doc: EditorialDoc): PanePick {
  const p = pool(doc);
  const h = hash(doc.headline);
  return { layout: byId(p[h % p.length]), tone: (h >> 4) % 2 };
}

/**
 * Auto for a run of texts shown together: rotate through each kind's layouts in
 * order, and switch colourway when a layout comes round again.
 */
export function autoPanes(docs: EditorialDoc[]): PanePick[] {
  const nth = new Map<string, number>();
  const seen = new Map<string, number>();
  return docs.map((d) => {
    const p = pool(d);
    const key = p.join();
    const n = nth.get(key) ?? 0;
    nth.set(key, n + 1);
    const id = p[n % p.length];
    const t = seen.get(id) ?? 0;
    seen.set(id, t + 1);
    return { layout: byId(id), tone: t % 2 };
  });
}
