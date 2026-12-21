// Shared pieces for the phone-pane layouts: a narrow (~390pt) and short (~375pt)
// window under a video player. The video is already the picture, so these
// layouts work with type, colour and the timecodes.
import { Fragment, type ReactNode } from "react";
import { fmtTime } from "../engine/timecode";
import type { Chapter, EditorialDoc, VideoInfo } from "../engine/types";

export const Html = ({ html, as: Tag = "span", className }: { html: string; as?: "span" | "p" | "div" | "h2" | "h3" | "b"; className?: string }) =>
  html ? <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null;

export const pad = (n: number) => String(n).padStart(2, "0");

/** Chips for a list of ranges; tapping one seeks the player. */
export function Times({ ranges, max = 4 }: { ranges: [number, number][]; max?: number }) {
  if (!ranges.length) return null;
  return (
    <span className="tcs">
      {ranges.slice(0, max).map(([a, b], i) => (
        <span key={i} className="tc" data-t={a}>
          {fmtTime(a)}
          {b > a ? `–${fmtTime(b)}` : ""}
        </span>
      ))}
    </span>
  );
}

/** Chapters, from a video summary or, for any other text, from its sections. */
export function chaptersOf(doc: EditorialDoc): Chapter[] {
  if (doc.video) return doc.video.chapters;
  const html = (b: EditorialDoc["sections"][number]["blocks"][number]) =>
    b.t === "p" || b.t === "quote" ? b.html : b.t === "ul" || b.t === "ol" ? b.items.join(" · ") : "";
  const fromSections = doc.sections
    .filter((s) => s.heading)
    .map((s) => ({ title: s.heading, body: s.blocks.map(html).filter(Boolean).join(" "), group: "", ranges: [], tail: [], start: -1 }));
  if (fromSections.length) return fromSections;
  return doc.items.map((i) => ({ title: i.title, body: i.body, group: "", ranges: [], tail: [], start: -1 }));
}

export function videoOf(doc: EditorialDoc): VideoInfo {
  return (
    doc.video ?? {
      type: "explainer",
      chapters: chaptersOf(doc),
      leadRanges: [],
      duration: 0,
      cast: [],
      tracks: [],
      source: "",
      lead: doc.dek,
    }
  );
}

/** Lets the phone highlight the chapter that's playing. */
export const playing = (c: Chapter) => (c.ranges.length ? { "data-r": c.ranges.map((r) => r.join("-")).join(",") } : {});

/** A strip of the video split at each chapter: a map of where things are. */
export function ChapterBar({ doc, label = true }: { doc: EditorialDoc; label?: boolean }) {
  const v = videoOf(doc);
  if (!v.duration) return null;
  const cs = v.chapters.map((c, i) => ({ c, i })).filter(({ c }) => c.ranges.length);
  if (cs.length < 2) return null;
  const sorted = [...cs].sort((a, b) => a.c.start - b.c.start);
  return (
    <div className="cbar" aria-label="Chapters along the video">
      {sorted.map(({ c, i }, k) => {
        const end = sorted[k + 1]?.c.start ?? v.duration;
        const span = Math.max(end - c.start, v.duration * 0.04);
        return (
          <span key={i} className="cbar-s" data-t={c.start} style={{ flexGrow: span }} title={`${fmtTime(c.start)}`}>
            {label ? i + 1 : ""}
          </span>
        );
      })}
    </div>
  );
}

/** Render chapters, dropping in each group's label where it changes. */
export function eachChapter(chapters: Chapter[], render: (c: Chapter, i: number) => ReactNode, group: (g: string) => ReactNode) {
  return chapters.map((c, i) => (
    <Fragment key={i}>
      {c.group && c.group !== chapters[i - 1]?.group && group(c.group)}
      {render(c, i)}
    </Fragment>
  ));
}

export function durationLine(doc: EditorialDoc): string {
  const v = videoOf(doc);
  const bits = [v.source, v.duration ? `${Math.round(v.duration / 60)} min` : "", `${v.chapters.length} parts`].filter(Boolean);
  return bits.join(" · ");
}

/** The people (and titles) the summary set in italics. */
export function people(doc: EditorialDoc, n = 4): string[] {
  return videoOf(doc).cast.slice(0, n);
}

/**
 * The subject's name, for layouts that set it huge. Headlines are title-cased,
 * so the name comes from the lead, where it's the capitalised run before a verb.
 * "In this profile, Olivia Rodrigo discusses…" → ["Olivia Rodrigo", "Discusses…"]
 */
export function splitName(headline: string, lead: string): [string, string] {
  const l = lead.replace(/^in (?:this|the|a|an) [^,]{3,90},\s*/i, "");
  const m = l.match(/^((?:[A-Z][\w'’.-]+\s){1,2}[A-Z][\w'’.-]+)\s[a-z]/);
  if (!m) return ["", headline];
  const n = m[1].split(" ").length;
  const words = headline.split(" ");
  return words.slice(0, n).join(" ") === m[1] ? [m[1], words.slice(n).join(" ")] : ["", headline];
}

/** Shrink a headline as it gets longer, so long ones don't fill the whole first screen. */
export const hfit = (t: string, big: number, small: number) => ({
  fontSize: `${Math.round(big - (big - small) * Math.min(1, Math.max(0, (t.length - 35) / 55)))}px`,
});
