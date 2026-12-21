import { fs, issueLine, Pic, Prose, Barcode } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./poster.css";

/** Poster: one huge idea. Built for short answers. */
export default function Poster({ doc }: TemplateProps) {
  const iss = issueLine(doc);
  return (
    <div className="mag t-poster">
      <Pic doc={doc} n={0} treat="duotone" className="ps-bg" />
      <div className="ps-top">
        <span>Field Notes</span>
        <span>{iss.date}</span>
        <span>{doc.kicker}</span>
      </div>
      <h1 style={fs(doc.headline, 14, 22, 7.5)}>{doc.headline}</h1>
      <div className="ps-bottom">
        {doc.dek && <p className="ps-dek">{doc.dek}</p>}
        <div className="ps-body">
          <Prose sections={doc.sections} />
        </div>
        <div className="ps-foot">
          <span>Pin it up</span>
          <Barcode seed={doc.headline} />
          <span>{doc.meta[0]?.value} {doc.meta[0]?.label}</span>
        </div>
      </div>
    </div>
  );
}
