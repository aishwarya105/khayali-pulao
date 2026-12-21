// A phone with a video on top and a bottom sheet holding the summary, sized to
// match a real "ask about this video" sheet: about 390×375pt of reading room.
import { marked, type Tokens } from "marked";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { artSvg } from "../engine/images";
import { sanitizeInline } from "../engine/sanitize";
import { chipTimes, fmtTime } from "../engine/timecode";
import type { EditorialDoc } from "../engine/types";
import { videoOf } from "./kit";
import type { PaneLayout } from "./index";

const inl = (s: string) => chipTimes(sanitizeInline(marked.parseInline(s, { async: false }) as string));

/** The text as a chat assistant shows it today: paragraphs and bullets. */
export function PlainSummary({ text }: { text: string }) {
  const html = useMemo(
    () =>
      marked
        .lexer(text)
        .map((t) => {
          if (t.type === "paragraph") return `<p>${inl((t as Tokens.Paragraph).text)}</p>`;
          if (t.type === "heading") return `<h3>${inl((t as Tokens.Heading).text)}</h3>`;
          if (t.type === "list") return `<ul>${(t as Tokens.List).items.map((i) => `<li>${inl(i.text)}</li>`).join("")}</ul>`;
          return "";
        })
        .join(""),
    [text],
  );
  return (
    <div className="plain">
      <span className="plain-star">✦</span>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export function Phone({ doc, text, layout, tone = 0, mode }: { doc: EditorialDoc; text: string; layout: PaneLayout; tone?: number; mode: "after" | "before" }) {
  const [t, setT] = useState(0);
  const [own, setOwn] = useState<"after" | "before" | null>(null);
  const view = own ?? mode;
  const body = useRef<HTMLDivElement>(null);
  const v = videoOf(doc);
  const dur = v.duration || 600;
  const art = useMemo(() => artSvg(doc.headline, 390, 220), [doc.headline]);
  const Layout = layout.component;

  useEffect(() => setOwn(null), [mode]);
  // Light up whatever chapter covers the playhead.
  useEffect(() => {
    body.current?.querySelectorAll<HTMLElement>("[data-r]").forEach((el) => {
      const on = (el.dataset.r ?? "").split(",").some((r) => {
        const [a, b] = r.split("-").map(Number);
        return t >= a && t <= Math.max(b, a + 1);
      });
      el.classList.toggle("on", on && t > 0);
    });
  }, [t, view, layout]);

  const seek = (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-t]");
    if (el?.dataset.t) setT(Number(el.dataset.t));
  };

  return (
    <div className="phone">
      <div className="ph-status">
        <b>13:17</b>
        <span className="ph-icons">
          <i className="sig" />
          <i className="bat" />
        </span>
      </div>
      <div className="ph-video">
        <div className="ph-art" dangerouslySetInnerHTML={{ __html: art }} />
        <span className="ph-play" aria-hidden>
          ▶
        </span>
        <span className="ph-time">
          {fmtTime(t)} / {fmtTime(dur)}
        </span>
        <div className="ph-progress">
          <i style={{ width: `${(t / dur) * 100}%` }} />
          {v.chapters.map((c, i) => (c.start > 0 ? <b key={i} style={{ left: `${(c.start / dur) * 100}%` }} /> : null))}
        </div>
      </div>
      <div className="ph-sheet">
        <div className="ph-grab" />
        <div className="ph-head">
          <span>Ask about this video</span>
          <button className="ph-flip" onClick={() => setOwn(view === "after" ? "before" : "after")} title="Compare with the plain answer">
            {view === "after" ? "Plain" : "Magazine"}
          </button>
        </div>
        <div className="ph-body" ref={body} onClick={seek}>
          {view === "after" ? (
            <div className={`tone-${tone}`}>
              <Layout doc={doc} />
            </div>
          ) : <PlainSummary text={text} />}
        </div>
        <div className="ph-foot">
          <div className="ph-ask">
            Ask a question…
            <svg viewBox="0 0 24 24" aria-hidden>
              <rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </div>
          <div className="ph-home" />
        </div>
      </div>
    </div>
  );
}
