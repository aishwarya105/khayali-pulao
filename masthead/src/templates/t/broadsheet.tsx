import { withoutTakeaways, fs, issueLine, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./broadsheet.css";

/** The Daily Dispatch: a broadsheet front page for briefings and summaries. */
export default function Broadsheet({ doc }: TemplateProps) {
  const iss = issueLine(doc);
  const day = new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return (
    <div className="mag t-broadsheet">
      <div className="bs-ears">
        <span>“All the text that fits”</span>
        <span>Late Edition</span>
      </div>
      <div className="bs-name">The Daily Dispatch</div>
      <div className="bs-dateline">
        <span>Vol. CXXV · No. {iss.no * 431}</span>
        <span>{day}</span>
        <span>{doc.meta[0]?.value} {doc.meta[0]?.label}</span>
      </div>
      <div className="bs-front">
        <div className="bs-lead">
          <div className="bs-kicker">{doc.kicker}</div>
          <h1 style={fs(doc.headline, 4.8, 28, 2.6)}>{doc.headline}</h1>
          {doc.dek && <p className="bs-dek">{doc.dek}</p>}
          <div className="bs-by">{doc.byline}</div>
          <Pic doc={doc} n={0} treat="contrast" ratio="3/2" className="bs-pic" caption />
          <p className="bs-cap">{doc.imageQueries[0] ? `Pictured: ${doc.imageQueries[0]}.` : ""}</p>
        </div>
        <aside className="bs-side">
          {doc.takeaways.length > 0 && (
            <div className="bs-box">
              <h3>The Bottom Line</h3>
              <ul>
                {doc.takeaways.map((t, i) => (
                  <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
                ))}
              </ul>
            </div>
          )}
          {doc.stats.length > 0 && (
            <div className="bs-stats">
              <h3>By the Numbers</h3>
              {doc.stats.slice(0, 4).map((s, i) => (
                <div key={i} className="bs-stat">
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
          {doc.pullQuotes[0] && <blockquote className="bs-quote">{doc.pullQuotes[0]}</blockquote>}
          <Pic doc={doc} n={1} treat="contrast" ratio="1/1" />
        </aside>
      </div>
      <div className="bs-body">
        <Prose sections={withoutTakeaways(doc)} quotes={doc.pullQuotes.slice(1)} quoteEvery={3} dropcap />
      </div>
      <div className="bs-foot">Continued on A{(iss.no % 20) + 2} · Printed by Masthead</div>
    </div>
  );
}
