// Video timecodes like "(0:00-0:57, 13:43-14:04)" in summaries of videos.

const TC = String.raw`(?:\d{1,2}:)?\d{1,2}:\d{2}`;
const RANGE = String.raw`${TC}(?:\s*[-–]\s*${TC})?`;
const GROUP = String.raw`\((${RANGE}(?:\s*,\s*${RANGE})*)\)`;

export type Range = [number, number];

/** A parenthesised group of timecodes, with the space before it. */
export const groupRe = () => new RegExp(String.raw`\s*` + GROUP, "g");

export function toSeconds(tc: string): number {
  return tc
    .trim()
    .split(":")
    .reduce((n, part) => n * 60 + Number(part), 0);
}

export function fmtTime(s: number): string {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** "0:00-0:57, 13:43" → [[0,57],[823,823]] */
export function parseRanges(inner: string): Range[] {
  return inner.split(",").map((r) => {
    const [a, b] = r.split(/[-–]/).map(toSeconds);
    return [a, b ?? a];
  });
}

/** Every range in a piece of text. */
export function allRanges(text: string): Range[] {
  return [...text.matchAll(groupRe())].flatMap((m) => parseRanges(m[1]));
}

export function countGroups(text: string): number {
  return [...text.matchAll(groupRe())].length;
}

export function stripTimes(text: string): string {
  return text.replace(groupRe(), "");
}

/** Turn timecode groups in (already sanitized) HTML into tappable chips. Only digits and colons go into the markup. */
export function chipTimes(html: string): string {
  return html.replace(groupRe(), (_, inner: string) => {
    const chips = parseRanges(inner)
      .map(([a, b]) => `<span class="tc" data-t="${a}">${fmtTime(a)}${b > a ? "–" + fmtTime(b) : ""}</span>`)
      .join("");
    return ` <span class="tcs">${chips}</span>`;
  });
}
