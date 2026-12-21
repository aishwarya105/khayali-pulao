import type { ComponentType } from "react";
import type { EditorialDoc, VideoType } from "../engine/types";
import { Conversation, LateNight, Lessons, Rundown, Scene, Setlist, Spotlight, Tour } from "./layouts";
import "./pane.css";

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
];

const BY_TYPE: Record<VideoType, string> = {
  explainer: "rundown",
  interview: "convo",
  talkshow: "late",
  lessons: "lessons",
  performance: "setlist",
  breakdown: "scene",
  tour: "tour",
  profile: "spot",
};

/** Auto: pick by the kind of video; text that isn't a video summary gets the most general layout. */
export function autoPane(doc: EditorialDoc): PaneLayout {
  const id = doc.video ? BY_TYPE[doc.video.type] : doc.kind === "howto" || doc.kind === "list" || doc.kind === "plan" ? "lessons" : "rundown";
  return PANE_LAYOUTS.find((l) => l.id === id)!;
}
