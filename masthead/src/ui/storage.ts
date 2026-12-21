import LZString from "lz-string";
import type { EditorialDoc } from "../engine/types";
import { deepSanitize } from "../engine/sanitize";
import type { ImageSource } from "../engine/images";

export interface Settings {
  apiKey: string;
  model: string;
  imageSource: ImageSource;
  unsplashKey: string;
}

const KEY = "masthead.settings.v1";
const DRAFT = "masthead.draft.v1";

export function loadSettings(): Settings {
  const d: Settings = { apiKey: "", model: "claude-opus-5-5", imageSource: "web", unsplashKey: "" };
  if (import.meta.env.VITE_DEMO === "1") return { ...d, imageSource: "art" };
  try {
    return { ...d, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return d;
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage can be unavailable (private mode, sandboxed frames).
  }
}

export interface Edits {
  headline?: string;
  dek?: string;
  kicker?: string;
}

/** Everything needed to reproduce a spread. Lives in the URL hash for sharing. */
export interface Snapshot {
  v: 1;
  text: string;
  prompt: string;
  tpl: string;
  doc?: EditorialDoc | null;
  edits?: Edits;
  images?: Record<string, string>;
}

export function encodeSnapshot(s: Snapshot): string {
  // Uploaded images are data: URLs, far too large for a link.
  const images = Object.fromEntries(Object.entries(s.images ?? {}).filter(([, v]) => !v.startsWith("data:")));
  return LZString.compressToEncodedURIComponent(JSON.stringify({ ...s, images }));
}

export function decodeSnapshot(hash: string): Snapshot | null {
  const m = hash.match(/[#&]s=([^&]+)/);
  if (!m) return null;
  try {
    const j = JSON.parse(LZString.decompressFromEncodedURIComponent(m[1]) ?? "");
    if (!(j?.v === 1 && typeof j.text === "string")) return null;
    // A shared link is someone else's content: never trust its markup.
    const images = Object.fromEntries(Object.entries(j.images ?? {}).filter(([, u]) => typeof u === "string" && /^https:\/\//.test(u)));
    return { ...j, doc: j.doc ? deepSanitize(j.doc) : null, edits: j.edits ? deepSanitize(j.edits) : undefined, images };
  } catch {
    return null;
  }
}

export function saveDraft(s: Snapshot) {
  try {
    localStorage.setItem(DRAFT, JSON.stringify(s));
  } catch {
    /* quota: uploaded images can be big; drafts are best-effort */
  }
}

export function loadDraft(): Snapshot | null {
  try {
    const j = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
    return j?.v === 1 ? j : null;
  } catch {
    return null;
  }
}
