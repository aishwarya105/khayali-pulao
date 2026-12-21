import { withoutTakeaways, fs, Pic, Prose } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./terminal.css";

/** Source: a dark tech zine where the code is the hero. */
export default function Terminal({ doc }: TemplateProps) {
  const slug = doc.headline.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return (
    <div className="mag t-terminal">
      <div className="tm-bar">
        <span className="tm-dots">
          <i />
          <i />
          <i />
        </span>
        <span>~/masthead/{slug}.md</span>
        <span>{doc.code.length} snippets · {doc.meta[0]?.value} {doc.meta[0]?.label}</span>
      </div>
      <header className="tm-head">
        <div>
          <div className="tm-kicker">
            <span>$</span> cat {doc.kicker.toLowerCase().replace(/\s+/g, "_")}
            <b className="tm-caret" />
          </div>
          <h1 style={fs(doc.headline, 6.4, 18, 3)}>{doc.headline}</h1>
          {doc.dek && <p className="tm-dek">{doc.dek}</p>}
        </div>
        <div className="tm-art">
          <Pic doc={doc} n={0} treat="duotone" ratio="1/1" />
          <pre aria-hidden>{`{\n  "kind": "${doc.kind}",\n  "words": ${doc.wordCount},\n  "sections": ${doc.sections.length}\n}`}</pre>
        </div>
      </header>
      <div className="tm-body">
        <Prose sections={withoutTakeaways(doc)} numbered quotes={doc.pullQuotes} quoteEvery={2} />
      </div>
      {doc.takeaways.length > 0 && (
        <div className="tm-tldr">
          <span>// TL;DR</span>
          <ul>
            {doc.takeaways.map((t, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
            ))}
          </ul>
        </div>
      )}
      <div className="tm-foot">EOF · exit 0</div>
    </div>
  );
}
