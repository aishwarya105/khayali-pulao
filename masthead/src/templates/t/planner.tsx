import { BlockView, fs, Pic, plainText, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./planner.css";

/** The Planner: grid-paper agenda with sticky-note cards and a checklist. */
export default function Planner({ doc }: TemplateProps) {
  const cards = doc.sections.filter((s) => s.heading);
  const intro = doc.sections.filter((s) => !s.heading);
  const split = (h: string) => {
    const p = plainText(h);
    const m = p.match(/^((?:week|day|phase|month|step|stage|part)\s*\d+|(?:mon|tues|wednes|thurs|fri|satur|sun)day|morning|afternoon|evening|\d{1,2}:\d{2}\s*(?:am|pm)?)\s*[:—–.-]?\s*(.*)$/i);
    return m ? { label: m[1], title: m[2] || m[1] } : { label: "", title: p };
  };
  return (
    <div className="mag t-planner">
      <header className="pl-head">
        <div>
          <div className="pl-kicker">
            {doc.kicker} <span>· {cards.length} blocks</span>
          </div>
          <h1 style={fs(doc.headline, 6, 20, 3)}>{doc.headline}</h1>
          {doc.dek && <p className="pl-dek">{doc.dek}</p>}
        </div>
        <Pic doc={doc} n={0} ratio="1/1" className="pl-pic" />
      </header>
      <div className="pl-progress" aria-hidden>
        {cards.map((_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      {intro.length > 0 && (
        <div className="pl-intro">
          <Prose sections={intro} />
        </div>
      )}
      <div className="pl-board">
        {cards.map((s, i) => {
          const h = split(s.heading);
          return (
            <article key={i} className={`pl-card n${i % 4}`}>
              {h.label && <div className="pl-label">{h.label}</div>}
              <h3>{h.title}</h3>
              {s.blocks.map((b, k) => (
                <BlockView key={k} b={b} />
              ))}
            </article>
          );
        })}
      </div>
      {doc.pullQuotes[0] && (
        <div className="pl-motto">
          <span>Remember</span>
          {doc.pullQuotes[0]}
        </div>
      )}
    </div>
  );
}
