import { withoutTakeaways, fs, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./folio.css";

/** Folio: red Swiss grid with oversized numbers for reports and analysis. */
export default function Folio({ doc }: TemplateProps) {
  const stats = doc.stats.slice(0, 4);
  return (
    <div className="mag t-folio">
      <header className="fo-head">
        <div className="fo-red">
          <div className="fo-kicker">
            <span>{doc.kicker}</span>
            <span>Report</span>
          </div>
          <h1 style={fs(doc.headline, 6.2, 18, 3)}>{doc.headline}</h1>
        </div>
        <div className="fo-side">
          <Pic doc={doc} n={0} treat="contrast" className="fo-pic" />
          {doc.dek && <p className="fo-dek">{doc.dek}</p>}
        </div>
      </header>
      {stats.length > 0 && (
        <div className="fo-stats" style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}>
          {stats.map((s, i) => (
            <div key={i} className="fo-stat">
              <b>{s.value}</b>
              <span>{s.label}</span>
              <i style={{ width: `${30 + ((i * 37 + s.value.length * 13) % 70)}%` }} />
            </div>
          ))}
        </div>
      )}
      <div className="fo-grid">
        <div className="fo-body">
          <Prose sections={withoutTakeaways(doc)} numbered quotes={doc.pullQuotes} quoteEvery={2} />
        </div>
        <aside className="fo-rail">
          {doc.takeaways.length > 0 && (
            <div className="fo-take">
              <h3>Takeaways</h3>
              <ol>
                {doc.takeaways.map((t, i) => (
                  <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
                ))}
              </ol>
            </div>
          )}
          <Pic doc={doc} n={1} treat="contrast" ratio="3/4" />
          <div className="fo-index">
            {doc.keywords.slice(0, 8).map((k, i) => (
              <span key={i}>{k}</span>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
