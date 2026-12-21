import { useId } from "react";
import { fs, issueLine, Pic, Prose, PullQuote } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./feature.css";

/** The Feature: long-form opener with a giant initial, three-column body. */
export default function Feature({ doc }: TemplateProps) {
  const iss = issueLine(doc);
  const initial = (doc.headline.match(/[A-Za-z]/)?.[0] ?? "M").toUpperCase();
  const [q1, ...qs] = doc.pullQuotes;
  const mid = "ftm" + useId().replace(/:/g, "");
  return (
    <div className="mag t-feature">
      <div className="ft-open">
        <div className="ft-letter-wrap">
          <Pic doc={doc} n={0} treat="warm" className="ft-letter-pic" />
          <svg className="ft-letter" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid meet" aria-hidden>
            <defs>
              <mask id={mid}>
                <rect width="100" height="120" fill="white" />
                <text x="50" y="104" textAnchor="middle" fontFamily="Playfair Display" fontWeight="900" fontSize={/[MW]/.test(initial) ? 96 : 132} fill="black">
                  {initial}
                </text>
              </mask>
            </defs>
            <rect width="100" height="120" fill="var(--paper)" mask={`url(#${mid})`} />
          </svg>
        </div>
        <div className="ft-titles">
          <div className="ft-folio">
            <span>{doc.kicker}</span>
            <span>{iss.month} {iss.year}</span>
          </div>
          <h1 style={fs(doc.headline, 7, 18, 3.4)}>{doc.headline}</h1>
          {doc.dek && <p className="ft-dek">{doc.dek}</p>}
          <div className="ft-by">
            <span>{doc.byline}</span>
            <span>{doc.meta.map((m) => `${m.value} ${m.label}`).join(" · ")}</span>
          </div>
        </div>
      </div>
      {q1 && <PullQuote text={q1} className="ft-bigq" />}
      <div className="ft-body">
        <Prose sections={doc.sections} quotes={qs} quoteEvery={2} dropcap />
      </div>
      <div className="ft-strip">
        <Pic doc={doc} n={1} treat="warm" ratio="4/3" caption />
        <Pic doc={doc} n={2} treat="bw" ratio="4/3" caption />
        <Pic doc={doc} n={3} treat="warm" ratio="4/3" caption />
      </div>
      <div className="ft-end">■</div>
    </div>
  );
}
