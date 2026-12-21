import { fs, Pic, Prose, remaining } from "../kit";
import type { TemplateProps } from "../../engine/types";
import "./kitchen.css";

/** Test Kitchen: recipe card spread with ingredients rail and big numbered steps. */
export default function Kitchen({ doc }: TemplateProps) {
  const hasIng = doc.ingredients.length > 0;
  const steps = doc.steps;
  const skip = (b: Parameters<ReturnType<typeof remaining>>[0]) =>
    remaining(doc, { steps: true })(b) || (hasIng && b.t === "ul" && b.items.length === doc.ingredients.length && b.items[0] === doc.ingredients[0]);
  // Sections that only held the ingredients or the method are now furniture.
  const rest = doc.sections
    .map((s) => ({ ...s, blocks: s.blocks.filter((b) => !skip(b)) }))
    .filter((s) => s.blocks.length > 0 && !/^\s*(<[^>]+>)*\s*(\*\*)?(serves|prep)/i.test(s.blocks[0].t === "p" ? s.blocks[0].html : ""));
  return (
    <div className="mag t-kitchen">
      <div className="tk-top">
        <div className="tk-title">
          <div className="tk-kicker">{doc.kicker} · Recipe No. {(doc.wordCount % 300) + 100}</div>
          <h1 style={fs(doc.headline, 7.4, 16, 3.6)}>{doc.headline}</h1>
          {doc.dek && <p className="tk-dek">{doc.dek}</p>}
          <div className="tk-meta">
            {doc.meta.map((m, i) => (
              <div key={i}>
                <b>{m.value}</b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="tk-plate">
          <Pic doc={doc} n={0} className="tk-round" caption />
          <Pic doc={doc} n={1} className="tk-small" />
        </div>
      </div>
      <div className="tk-main">
        {hasIng && (
          <aside className="tk-ing">
            <h2>You’ll need</h2>
            <ul>
              {doc.ingredients.map((x, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: x }} />
              ))}
            </ul>
          </aside>
        )}
        <div className="tk-method">
          {steps.length > 0 && (
            <>
              <h2>Method</h2>
              <ol className="tk-steps">
                {steps.map((s, i) => (
                  <li key={i}>
                    <span className="tk-n">{i + 1}</span>
                    <div>
                      {s.title && <h4 dangerouslySetInnerHTML={{ __html: s.title }} />}
                      <p dangerouslySetInnerHTML={{ __html: s.body }} />
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
          <div className="tk-rest">
            <Prose sections={rest} />
          </div>
        </div>
      </div>
      {doc.pullQuotes[0] && (
        <div className="tk-tip">
          <span>Kitchen note</span>
          {doc.pullQuotes[0]}
        </div>
      )}
    </div>
  );
}
