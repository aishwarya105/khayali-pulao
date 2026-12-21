import { Barcode, fs, issueLine, Pic, Prose, PullQuote, plainText } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./cover.css";

/** Cover Story: a fashion-glossy cover with coverlines, then the opener. */
export default function Cover({ doc }: TemplateProps) {
  const iss = issueLine(doc);
  const brand = (doc.keywords.find((k) => k.length >= 4 && k.length <= 9) ?? doc.kicker).toUpperCase();
  const lines = doc.sections.filter((s) => s.heading).slice(0, 4);
  const [first, ...rest] = doc.pullQuotes;
  return (
    <div className="mag t-cover">
      <div className="cv-left">
      <div className="cv-page cv-front">
        <Pic doc={doc} n={0} treat="bw" className="cv-hero" />
        <div className="cv-top">
          <span>{iss.month} {iss.year}</span>
          <span>{doc.kicker}</span>
          <span>No. {iss.no}</span>
        </div>
        <div className="cv-brand" style={{ ["--bs" as string]: `${Math.min(10, 52 / Math.max(4, brand.length)).toFixed(2)}cqi` }}>{brand}</div>
        <div className="cv-lines">
          {lines.map((s, i) => (
            <div key={i} className={`cv-line l${i}`}>
              <b>{plainText(s.heading)}</b>
            </div>
          ))}
        </div>
        <div className="cv-main">
          <h1 style={fs(doc.headline, 5.2, 22, 2.4)}>{doc.headline}</h1>
          {doc.dek && <p>{doc.dek.length > 140 ? doc.dek.slice(0, 137).replace(/\s\S*$/, "") + "…" : doc.dek}</p>}
        </div>
        <div className="cv-foot">
          <Barcode seed={doc.headline} />
          <span>{doc.meta[0]?.value} {doc.meta[0]?.label}</span>
        </div>
      </div>
        {lines.length > 0 && (
          <ol className="cv-contents">
            <li className="cv-ct-h">In this story</li>
            {doc.sections.filter((s) => s.heading).map((s, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {plainText(s.heading)}
              </li>
            ))}
          </ol>
        )}
        <Pic doc={doc} n={2} treat="bw" className="cv-fill" />
      </div>
      <div className="cv-page cv-inside">
        <div className="cv-in-head">
          <span className="cv-kick">{doc.kicker}</span>
          <h2 style={fs(doc.headline, 5.4, 26, 2.8)}>{doc.headline}</h2>
          {doc.dek && <p className="cv-dek">{doc.dek}</p>}
          <div className="cv-by">{doc.byline} · {iss.date}</div>
        </div>
        {first && <PullQuote text={first} className="cv-pq" />}
        <div className="cv-body">
          <Prose sections={doc.sections} quotes={rest} quoteEvery={3} dropcap />
        </div>
        <Pic doc={doc} n={1} treat="bw" ratio="16/10" className="cv-in-pic" caption />
      </div>
    </div>
  );
}
