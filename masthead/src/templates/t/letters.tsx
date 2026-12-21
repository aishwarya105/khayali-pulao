import { fs, Pic, Prose, sectionText } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./letters.css";

/** Dear Reader: an advice column, soft and unhurried, with handwritten asides. */
export default function Letters({ doc }: TemplateProps) {
  // The handwritten aside after section one shouldn't repeat section one.
  const first = sectionText(doc.sections[0]) + sectionText(doc.sections[1]);
  const q1 = doc.pullQuotes.find((q) => !first.includes(q));
  const [q2, ...qs] = doc.pullQuotes.filter((q) => q !== q1);
  return (
    <div className="mag t-letters">
      <div className="lt-hero">
        <Pic doc={doc} n={0} treat="warm" className="lt-pic" />
        <div className="lt-script" aria-hidden>
          Dear reader,
        </div>
      </div>
      <div className="lt-col">
        <div className="lt-kicker">{doc.kicker}</div>
        <h1 style={fs(doc.headline, 5.4, 22, 2.8)}>{doc.headline}</h1>
        {doc.dek && <p className="lt-dek">{doc.dek}</p>}
        <div className="lt-rule">❧</div>
        <div className="lt-body">
          <Prose sections={doc.sections} quotes={qs} quoteEvery={2} dropcap renderAfter={(i) => (i === 0 && q1 ? <aside className="lt-note">{q1}</aside> : null)} />
        </div>
        {q2 && <div className="lt-close">{q2}</div>}
        <div className="lt-sign">
          With care,
          <span>— the Masthead desk</span>
        </div>
      </div>
    </div>
  );
}
