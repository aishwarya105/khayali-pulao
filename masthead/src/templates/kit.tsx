// Shared parts every layout is built from.

import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Block, EditorialDoc, Section } from "../engine/types";
import { artSvg, searchImages, type FoundImage, type ImageSource } from "../engine/images";

// ---------- image context ----------

export interface ImageCtx {
  source: ImageSource;
  unsplashKey: string;
  overrides: Record<string, string>;
  setOverride: (slot: string, url: string | null) => void;
  shuffles: Record<string, number>;
  shuffle: (slot: string) => void;
  editable: boolean;
}

export const ImagesContext = createContext<ImageCtx>({
  source: "art",
  unsplashKey: "",
  overrides: {},
  setOverride: () => {},
  shuffles: {},
  shuffle: () => {},
  editable: false,
});

export type Treatment = "none" | "bw" | "duotone" | "halftone" | "warm" | "riso" | "cutout" | "contrast";

interface PicProps {
  doc: EditorialDoc;
  /** Which image in the layout this is. Picks the query and result. */
  n: number;
  query?: string;
  ratio?: string;
  treat?: Treatment;
  className?: string;
  style?: CSSProperties;
  caption?: boolean;
}

export function Pic({ doc, n, query, ratio, treat = "none", className = "", style, caption = false }: PicProps) {
  const ctx = useContext(ImagesContext);
  const qs = doc.imageQueries.length ? doc.imageQueries : doc.keywords;
  const q = query ?? qs[n % Math.max(1, qs.length)] ?? doc.headline;
  const slot = `${n}`;
  const [found, setFound] = useState<FoundImage[] | null>(null);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    setFound(null);
    searchImages(q, ctx.source, ctx.unsplashKey).then((r) => live && setFound(r));
    return () => {
      live = false;
    };
  }, [q, ctx.source, ctx.unsplashKey]);

  const override = ctx.overrides[slot];
  const usable = (found ?? []).filter((f) => !failed.has(f.url));
  // Spread picks across results so two slots on the same query differ.
  const offset = Math.floor(n / Math.max(1, qs.length)) + (ctx.shuffles[slot] ?? 0);
  const img = usable.length ? usable[offset % usable.length] : null;
  const art = useMemo(() => artSvg(`${q}-${n}-${ctx.shuffles[slot] ?? 0}`), [q, n, ctx.shuffles[slot]]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => ctx.setOverride(slot, String(rd.result));
    rd.readAsDataURL(f);
  };

  return (
    <figure className={`pic treat-${treat} ${className}`} style={{ aspectRatio: ratio, ...style }}>
      {override ? (
        <img src={override} alt="" />
      ) : img ? (
        <img
          src={img.url}
          alt={q}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed((s) => new Set(s).add(img.url))}
        />
      ) : (
        <div className="art" dangerouslySetInnerHTML={{ __html: art }} />
      )}
      {caption && img && !override && (
        <figcaption className="credit">
          <a href={img.link} target="_blank" rel="noopener noreferrer">
            {img.credit || "Source"}
          </a>
        </figcaption>
      )}
      {ctx.editable && (
        <div className="pic-tools" data-noprint>
          <button title="Try another image" onClick={() => (override ? ctx.setOverride(slot, null) : ctx.shuffle(slot))}>
            ↻
          </button>
          <button title="Use your own image" onClick={() => fileRef.current?.click()}>
            ⇪
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </div>
      )}
    </figure>
  );
}

// ---------- text ----------

export const H = ({ html, as: As = "span", className }: { html: string; as?: any; className?: string }) => (
  <As className={className} dangerouslySetInnerHTML={{ __html: html }} />
);

export function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p":
      return <p dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "h":
      return <h4 className="subhead" dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "ul":
      return (
        <ul>
          {b.items.map((i, k) => (
            <li key={k} dangerouslySetInnerHTML={{ __html: i }} />
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol>
          {b.items.map((i, k) => (
            <li key={k} dangerouslySetInnerHTML={{ __html: i }} />
          ))}
        </ol>
      );
    case "quote":
      return <blockquote dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "code":
      return (
        <pre className="code" data-lang={b.lang || undefined}>
          <code>{b.code}</code>
        </pre>
      );
    case "table":
      return (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} dangerouslySetInnerHTML={{ __html: h }} />
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} dangerouslySetInnerHTML={{ __html: c }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "hr":
      return <hr />;
  }
}

interface ProseProps {
  sections: Section[];
  /** Pull quotes to weave in between sections. */
  quotes?: string[];
  quoteEvery?: number;
  headingTag?: "h2" | "h3";
  dropcap?: boolean;
  skip?: (b: Block) => boolean;
  numbered?: boolean;
  renderAfter?: (i: number) => ReactNode;
}

/** The body copy: sections with headings, optional pull quotes woven in. */
export function Prose({ sections, quotes = [], quoteEvery = 2, headingTag: Ht = "h3", dropcap, skip, numbered, renderAfter }: ProseProps) {
  let q = 0;
  let firstP = true;
  return (
    <div className="prose">
      {sections.map((s, i) => {
        const blocks = skip ? s.blocks.filter((b) => !skip(b)) : s.blocks;
        // Nothing left once furniture was pulled out: drop the orphaned heading too.
        if (!blocks.length && (!s.heading || s.blocks.length > 0)) return null;
        const showQuote = quotes.length > q && i > 0 && i % quoteEvery === 0;
        return (
          <section key={i} className="sec">
            {showQuote && <PullQuote text={quotes[q++]} />}
            {s.heading && (
              <Ht className="sec-h">
                {numbered && <span className="sec-n">{String(i + 1).padStart(2, "0")}</span>}
                <span dangerouslySetInnerHTML={{ __html: numbered ? s.heading.replace(/^(step\s*)?\d+[.):]\s*/i, "") : s.heading }} />
              </Ht>
            )}
            {blocks.map((b, k) => {
              if (b.t === "p" && firstP && dropcap) {
                firstP = false;
                return <p key={k} className="dropcap" dangerouslySetInnerHTML={{ __html: b.html }} />;
              }
              return <BlockView key={k} b={b} />;
            })}
            {renderAfter?.(i)}
          </section>
        );
      })}
    </div>
  );
}

export const PullQuote = ({ text, className = "" }: { text: string; className?: string }) => (
  <aside className={`pullquote ${className}`}>
    <span dangerouslySetInnerHTML={{ __html: text }} />
  </aside>
);

/** Fake EAN-style barcode for covers. */
export function Barcode({ seed = "masthead" }: { seed?: string }) {
  const bars = useMemo(() => {
    const out: number[] = [];
    let h = 7;
    for (let i = 0; i < 46; i++) {
      h = (h * 31 + seed.charCodeAt(i % seed.length)) % 997;
      out.push(1 + (h % 3));
    }
    return out;
  }, [seed]);
  let x = 0;
  return (
    <svg className="barcode" viewBox="0 0 120 40" preserveAspectRatio="none">
      {bars.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={i < 3 || i > 42 ? 40 : 34} fill="currentColor" /> : null;
        x += w + 0.6;
        return r;
      })}
    </svg>
  );
}

export function issueLine(doc: EditorialDoc) {
  const d = new Date();
  const month = d.toLocaleString("en", { month: "long" }).toUpperCase();
  return { month, year: d.getFullYear(), no: (doc.wordCount % 90) + 10, date: d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }) };
}

/** Body sections minus the blocks a template has already shown as furniture. */
export function remaining(doc: EditorialDoc, opts: { lists?: boolean; tables?: boolean; code?: boolean; steps?: boolean } = {}) {
  return (b: Block) =>
    (!!opts.tables && b.t === "table") ||
    (!!opts.code && b.t === "code") ||
    (!!opts.lists && (b.t === "ul" || b.t === "ol")) ||
    (!!opts.steps && b.t === "ol" && doc.steps.length > 0 && b.items.length === doc.steps.length);
}

export const plainText = (html: string) => html.replace(/<[^>]*>/g, "");

export const Kicker = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`kicker ${className}`}>{children}</div>;

/** Headline size that shrinks as the headline grows. Returns a cqi length. */
export function fit(text: string, max: number, ideal = 24, min = max * 0.35) {
  const len = Math.max(1, text.length);
  const v = len <= ideal ? max : Math.max(min, max * Math.pow(ideal / len, 0.62));
  return `${v.toFixed(2)}cqi`;
}

/** Same as fit(), as a CSS custom property `--fs` so container queries can scale it. */
export const fs = (text: string, max: number, ideal = 24, min?: number) => ({ "--fs": fit(text, max, ideal, min) }) as CSSProperties;

/** Sections minus the "Key takeaways" list when a template already shows doc.takeaways as a box. */
export function withoutTakeaways(doc: EditorialDoc): Section[] {
  if (!doc.takeaways.length) return doc.sections;
  const first = doc.takeaways[0];
  return doc.sections
    .map((s) => ({ ...s, blocks: s.blocks.filter((b) => !((b.t === "ul" || b.t === "ol") && b.items[0] === first)) }))
    .filter((s) => s.blocks.length > 0);
}

/** Plain text of one section, for de-duplicating pull quotes against nearby copy. */
export const sectionText = (s: Section | undefined) =>
  s ? s.blocks.map((b) => ("html" in b ? b.html : "items" in b ? b.items.join(" ") : "")).join(" ").replace(/<[^>]*>/g, "") : "";
