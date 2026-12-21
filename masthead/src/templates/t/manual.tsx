import { fs, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./manual.css";

/** The Manual: Swiss grid, giant step numerals, one idea per row. */
export default function Manual({ doc }: TemplateProps) {
  const steps = doc.steps.length >= 2 ? doc.steps : doc.items;
  const usedSections = doc.steps.length < 2 && doc.items.length >= 2 && !doc.sections.some((s) => s.blocks.some((b) => (b.t === "ul" || b.t === "ol") && b.items.length === doc.items.length));
  const rest = usedSections ? doc.sections.filter((s) => !s.heading) : doc.sections;
  return (
    <div className="mag t-manual">
      <header className="mn-head">
        <div className="mn-big">{String(steps.length).padStart(2, "0")}</div>
        <div className="mn-titles">
          <div className="mn-kicker">
            <span>{doc.kicker}</span>
            <span>{steps.length} steps</span>
            <span>{doc.meta[0]?.value} {doc.meta[0]?.label}</span>
          </div>
          <h1 style={fs(doc.headline, 6, 20, 3)}>{doc.headline}</h1>
          {doc.dek && <p className="mn-dek">{doc.dek}</p>}
        </div>
      </header>
      <ol className="mn-steps">
        {steps.map((s, i) => (
          <li key={i} className="mn-step">
            <div className="mn-num">{String(i + 1).padStart(2, "0")}</div>
            <div className="mn-text">
              {s.title && <h3 dangerouslySetInnerHTML={{ __html: s.title }} />}
              <p dangerouslySetInnerHTML={{ __html: s.body }} />
            </div>
            {i % 2 === 0 && i < 6 ? <Pic doc={doc} n={i / 2} treat="contrast" ratio="4/3" className="mn-pic" /> : <div className="mn-spacer" />}
          </li>
        ))}
      </ol>
      <div className="mn-rest">
        <Prose sections={rest} skip={(b) => (b.t === "ul" || b.t === "ol") && b.items.length === steps.length} quotes={doc.pullQuotes} quoteEvery={2} />
      </div>
    </div>
  );
}
