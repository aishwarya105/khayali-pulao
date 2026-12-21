import { fs, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./riso.css";

const FONTS = ["Anton", "Abril Fatface", "Permanent Marker", "Rubik Mono One", "Shrikhand", "Bodoni Moda", "Archivo Black", "Syne"];

/** Ransom-note headline: each letter cut from a different "magazine". */
function Ransom({ text }: { text: string }) {
  let seed = 7;
  const r = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
  return (
    <h1 className="rz-ransom" aria-label={text}>
      {text.split(/(\s+)/).map((w, wi) =>
        /\s/.test(w) ? (
          <span key={wi} className="rz-sp"> </span>
        ) : (
          <span key={wi} className="rz-word" aria-hidden>
            {[...w].map((ch, i) => {
              const v = r();
              const cls = v < 0.25 ? "pk" : v < 0.45 ? "bl" : v < 0.62 ? "bk" : v < 0.75 ? "yl" : "pl";
              return (
                <span key={i} className={`rz-l ${cls}`} style={{ fontFamily: FONTS[Math.floor(r() * FONTS.length)], transform: `rotate(${(r() - 0.5) * 12}deg) translateY(${(r() - 0.5) * 8}%)` }}>
                  {ch}
                </span>
              );
            })}
          </span>
        ),
      )}
    </h1>
  );
}

/** Riso Zine: pink-and-blue risograph collage for creative and playful pieces. */
export default function Riso({ doc }: TemplateProps) {
  const verse = doc.kind === "creative";
  const head = doc.headline.length > 44 ? doc.headline.slice(0, 44).replace(/\s\S*$/, "") + "…" : doc.headline;
  return (
    <div className={`mag t-riso ${verse ? "is-verse" : ""}`}>
      <div className="rz-grain" aria-hidden />
      <header className="rz-head">
        <div className="rz-issue">
          <span>{doc.kicker}</span>
          <span>zine №{(doc.wordCount % 40) + 1}</span>
        </div>
        <div style={fs(head, 6.4, 14, 3.2)}>
          <Ransom text={head} />
        </div>
        {doc.dek && <p className="rz-dek">{doc.dek}</p>}
      </header>
      <div className="rz-collage">
        <Pic doc={doc} n={0} treat="riso" className="rz-p1" />
        <Pic doc={doc} n={1} treat="riso" className="rz-p2" style={{ ["--accent" as string]: "#0078bf" }} />
        <Pic doc={doc} n={2} treat="cutout" className="rz-p3" />
        <div className="rz-star">✶</div>
        {doc.pullQuotes[0] && <div className="rz-sticker">{doc.pullQuotes[0]}</div>}
        <div className="rz-tape t1" />
        <div className="rz-tape t2" />
      </div>
      <div className="rz-body">
        {verse ? (
          <div className="rz-verse">
            {doc.sections.flatMap((s) => s.blocks).map((b, i) =>
              b.t === "p" ? <p key={i} dangerouslySetInnerHTML={{ __html: b.html }} /> : null,
            )}
          </div>
        ) : (
          <Prose sections={doc.sections} quotes={doc.pullQuotes.slice(1)} quoteEvery={2} />
        )}
      </div>
      <div className="rz-foot">
        <span>made with scissors &amp; glue</span>
        <span>✂ - - - - - - - - - - - - - -</span>
      </div>
    </div>
  );
}
