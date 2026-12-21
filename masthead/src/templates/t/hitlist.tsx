import { fs, Pic, Prose, plainText } from "../kit";
import type { Item, TemplateProps } from "../../engine/types";
import "./hitlist.css";

/** The Hit List: a dense pop-culture grid of numbered picks. */
export default function HitList({ doc }: TemplateProps) {
  const items: Item[] = doc.items.length >= 2 ? doc.items : doc.steps;
  const usedList = (b: { t: string; items?: string[] }) => (b.t === "ul" || b.t === "ol") && b.items?.length === items.length;
  const fromHeadings = !doc.sections.some((s) => s.blocks.some(usedList));
  const rest = fromHeadings ? doc.sections.filter((s) => !s.heading) : doc.sections;
  const [lead, ...others] = items;
  // Titles like "The Road by Cormac McCarthy": split the credit onto its own line.
  const split = (t: string) => {
    const p = plainText(t);
    const m = p.match(/^(.+?)\s+(?:by|—|–)\s+(.+)$/);
    return m ? { name: m[1], credit: m[2] } : { name: p, credit: "" };
  };
  // "**The Road** by Cormac McCarthy — Bleak and spare…": lift the credit out of the body.
  const credited = (it: Item) => {
    const s = split(it.title);
    const m = it.body.match(/^\s*(?:by|from)\s+([^—–:<]{2,60}?)\s*[—–:]\s*/i);
    return m && !s.credit ? { ...s, credit: m[1], body: it.body.slice(m[0].length) } : { ...s, body: it.body };
  };
  return (
    <div className="mag t-hitlist">
      <header className="hl-head">
        <div className="hl-flag">
          <span>The</span>
          <b>Hit List</b>
        </div>
        <div className="hl-titles">
          <div className="hl-kicker">{doc.kicker} · {items.length} picks</div>
          <h1 style={fs(doc.headline, 5, 22, 2.6)}>{doc.headline}</h1>
          {doc.dek && <p>{doc.dek}</p>}
        </div>
      </header>
      {lead && (
        <article className="hl-lead">
          <Pic doc={doc} n={0} query={credited(lead).name} ratio="4/3" />
          <div>
            <div className="hl-rank">#1</div>
            <h2>{credited(lead).name}</h2>
            {credited(lead).credit && <div className="hl-credit">{credited(lead).credit}</div>}
            <p dangerouslySetInnerHTML={{ __html: credited(lead).body }} />
          </div>
        </article>
      )}
      <div className="hl-grid">
        {others.map((it, i) => {
          const t = credited(it);
          return (
            <article key={i} className={`hl-card c${i % 5}`}>
              <Pic doc={doc} n={i + 1} query={t.name} ratio="1/1" treat={i % 3 === 1 ? "bw" : "none"} />
              <div className="hl-rank">#{i + 2}</div>
              <h3>{t.name}</h3>
              {t.credit && <div className="hl-credit">{t.credit}</div>}
              <p dangerouslySetInnerHTML={{ __html: t.body }} />
            </article>
          );
        })}
      </div>
      <div className="hl-rest">
        <Prose sections={rest} skip={usedList} />
      </div>
      <div className="hl-ticker">
        {(items.length >= 4 ? items.map((it) => split(it.title).name) : doc.keywords).slice(0, 10).map((k, i) => (
          <span key={i}>★ {k}</span>
        ))}
      </div>
    </div>
  );
}
