import { fs, Pic, Prose, plainText } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./versus.css";

function sides(doc: TemplateProps["doc"]): [string, string] {
  const h = doc.headline;
  const m = h.match(/^(.+?)\s+(?:vs\.?|versus|or|v\.)\s+(.+?)(?:[:?,].*)?$/i);
  if (m) return [m[1].trim(), m[2].trim().replace(/\s+for .*/i, "")];
  if (doc.table && doc.table.head.length >= 3) return [plainText(doc.table.head[1]), plainText(doc.table.head[2])];
  const kw = doc.keywords;
  return [kw[0] ?? "This", kw[1] ?? "That"];
}

/** Head to Head: split-colour spread, scorecard table, verdict box. */
export default function Versus({ doc }: TemplateProps) {
  const [a, b] = sides(doc);
  const verdict =
    doc.sections.find((s) => /verdict/i.test(plainText(s.heading))) ??
    doc.sections.find((s) => /bottom line|recommend|conclusion|which (one|should)|the pick|my take/i.test(plainText(s.heading)));
  const rest = doc.sections.filter((s) => s !== verdict);
  return (
    <div className="mag t-versus">
      <header className="vs-head">
        <div className="vs-side vs-a">
          <Pic doc={doc} n={0} query={a} treat="duotone" className="vs-pic" />
          <h2 style={fs(a, 9, 7, 3.5)}>{a}</h2>
        </div>
        <div className="vs-side vs-b">
          <Pic doc={doc} n={1} query={b} treat="duotone" className="vs-pic" />
          <h2 style={fs(b, 9, 7, 3.5)}>{b}</h2>
        </div>
        <div className="vs-badge">VS</div>
      </header>
      <div className="vs-titles">
        <span className="vs-kicker">{doc.kicker}</span>
        <h1 style={fs(doc.headline, 3.6, 30, 2.2)}>{doc.headline}</h1>
        {doc.dek && <p>{doc.dek}</p>}
      </div>
      {doc.table && (
        <div className="vs-card">
          <table>
            <thead>
              <tr>
                {doc.table.head.map((h, i) => (
                  <th key={i} className={i === 1 ? "ca" : i === 2 ? "cb" : ""} dangerouslySetInnerHTML={{ __html: h || "Round" }} />
                ))}
              </tr>
            </thead>
            <tbody>
              {doc.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} dangerouslySetInnerHTML={{ __html: c }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="vs-body">
        <Prose sections={rest} skip={(bl) => bl.t === "table" && !!doc.table && bl.rows.length === doc.table.rows.length} quotes={doc.pullQuotes} quoteEvery={2} />
      </div>
      {(verdict || doc.takeaways.length > 0) && (
        <div className="vs-verdict">
          <div className="vs-vlabel">The Verdict</div>
          {verdict ? <Prose sections={[{ heading: "", blocks: verdict.blocks }]} /> : (
            <ul>{doc.takeaways.map((t, i) => <li key={i} dangerouslySetInnerHTML={{ __html: t }} />)}</ul>
          )}
        </div>
      )}
    </div>
  );
}
