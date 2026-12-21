import { fs, Pic, Prose, plainText } from "../kit";
import type { TemplateProps, TimelineEvent } from "../../engine/types";
import "./chronicle.css";

/** Chronicle: an archival timeline, big dates down a central spine. */
export default function Chronicle({ doc }: TemplateProps) {
  const events: TimelineEvent[] =
    doc.timeline.length >= 2
      ? doc.timeline
      : doc.sections.filter((s) => s.heading).map((s, i) => ({ date: toRoman(i + 1), title: plainText(s.heading), body: s.blocks.map((b) => (b.t === "p" ? b.html : b.t === "ul" || b.t === "ol" ? b.items.join("; ") : "")).join(" ") }));
  const fromHeadings = doc.timeline.length < 2 || doc.sections.some((s) => doc.timeline.some((e) => plainText(s.heading).startsWith(e.date)));
  const isEventList = (b: { t: string; items?: string[] }) => (b.t === "ul" || b.t === "ol") && b.items?.length === doc.timeline.length;
  const rest = (fromHeadings ? doc.sections.filter((s) => !s.heading) : doc.sections).map((s) => ({ ...s, blocks: s.blocks.filter((b) => !isEventList(b) && !(b.t === "p" && doc.timeline.some((e) => plainText(b.html).startsWith(e.date)))) }));
  const before = rest.slice(0, 1);
  const after = rest.slice(1);
  const span = events.length > 1 ? `${events[0].date} — ${events[events.length - 1].date}` : "";
  return (
    <div className="mag t-chronicle">
      <header className="ch-head">
        <div className="ch-kicker">
          <span>{doc.kicker}</span>
          <span>{span}</span>
        </div>
        <h1 style={fs(doc.headline, 6.6, 22, 3.2)}>{doc.headline}</h1>
        {doc.dek && <p className="ch-dek">{doc.dek}</p>}
        <div className="ch-intro">
          <Prose sections={before} dropcap />
        </div>
      </header>
      <ol className="ch-line">
        {events.map((e, i) => (
          <li key={i} className={i % 2 ? "r" : "l"}>
            <div className="ch-date">{e.date}</div>
            <div className="ch-card">
              {i % 3 === 0 && <Pic doc={doc} n={i / 3} query={`${e.title}`.split(/[:—]/)[0]} treat="warm" ratio="3/2" caption />}
              <h3 dangerouslySetInnerHTML={{ __html: e.title }} />
              {e.body && <p dangerouslySetInnerHTML={{ __html: e.body }} />}
            </div>
          </li>
        ))}
      </ol>
      {after.some((s) => s.blocks.length) && (
        <div className="ch-after">
          <Prose sections={after} />
        </div>
      )}
      {doc.pullQuotes[0] && <div className="ch-coda">{doc.pullQuotes[0]}</div>}
    </div>
  );
}

function toRoman(n: number) {
  const r: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let s = "";
  for (const [v, l] of r) while (n >= v) (s += l), (n -= v);
  return s;
}
