import { fs, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./interview.css";

/** Q&A: burgundy and cream, giant ampersand, call-and-response body. */
export default function Interview({ doc }: TemplateProps) {
  // Not a Q&A? Treat each titled section as a question so the layout still works.
  const qa = doc.qa.length
    ? doc.qa
    : doc.sections.filter((s) => s.heading).map((s) => ({ q: s.heading, a: s.blocks.map(asHtml).filter(Boolean).join("<br><br>") }));
  const isQ = (h: string) => qa.some((x) => x.q === h);
  const intro = doc.sections.filter((s) => !isQ(s.heading) && !s.blocks.some((b) => b.t === "p" && qa.some((x) => x.q === b.html || b.html.includes(x.q))));
  const [lastQ] = doc.pullQuotes;
  return (
    <div className="mag t-interview">
      <div className="qa-open">
        <div className="qa-mark" aria-hidden>
          <span>Q</span>
          <i>&amp;</i>
          <span>A</span>
        </div>
        <div className="qa-titles">
          <div className="qa-kicker">{doc.kicker}</div>
          <h1 style={fs(doc.headline, 4.6, 26, 2.6)}>{doc.headline}</h1>
          {doc.dek && <p className="qa-dek">{doc.dek}</p>}
          <div className="qa-count">{qa.length} questions, answered</div>
        </div>
        <Pic doc={doc} n={0} treat="duotone" className="qa-portrait" />
      </div>
      <div className="qa-body">
        {intro.length > 0 && (
          <div className="qa-intro">
            <Prose sections={intro} />
          </div>
        )}
        {qa.map((x, i) => (
          <div key={i} className="qa-pair">
            <div className="qa-q">
              <span className="qa-l">Q.</span>
              <span dangerouslySetInnerHTML={{ __html: x.q.replace(/<\/?strong>/g, "") }} />
            </div>
            <div className="qa-a">
              <span className="qa-l">A.</span>
              <span dangerouslySetInnerHTML={{ __html: x.a }} />
            </div>
            {i === 1 && lastQ && <aside className="qa-pq">“{lastQ}”</aside>}
          </div>
        ))}
      </div>
    </div>
  );
}

function asHtml(b: TemplateProps["doc"]["sections"][number]["blocks"][number]): string {
  if (b.t === "p" || b.t === "quote") return b.html;
  if (b.t === "ul" || b.t === "ol") return b.items.map((i) => `• ${i}`).join("<br>");
  if (b.t === "code") return `<code>${b.code.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</code>`;
  return "";
}
