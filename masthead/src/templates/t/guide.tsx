import { fs, Pic, Prose, plainText } from "../kit";
import type { Section, TemplateProps } from "../../engine/types";
import "./guide.css";

/** Field Guide: the yellow travel-guide grid, one numbered page per stop. */
export default function Guide({ doc }: TemplateProps) {
  const useTimeline = doc.timeline.length >= 2;
  const stops = useTimeline
    ? doc.timeline.map((e) => ({ label: e.date, title: e.title, body: e.body }))
    : doc.sections.filter((s) => s.heading).map((s, i) => ({ label: `No. ${i + 1}`, title: plainText(s.heading), body: s.blocks.map(blockText).join(" ") }));
  const isStop = (s: Section) =>
    useTimeline ? doc.timeline.some((e) => plainText(s.heading).toLowerCase().startsWith(e.date.toLowerCase())) : !!s.heading;
  const rest = doc.sections.filter((s) => !isStop(s));
  const intro = rest.filter((s) => !s.heading);
  const notes = rest.filter((s) => s.heading);
  const page0 = 18 + (doc.wordCount % 40);
  return (
    <div className="mag t-guide">
      <header className="fg-head">
        <div className="fg-tab">
          <span>Field Guide</span>
          <span>{doc.meta.map((m) => `${m.value} ${m.label}`).join(" / ")}</span>
        </div>
        <h1 style={fs(doc.headline, 8.5, 16, 3.6)}>{doc.headline}</h1>
        <div className="fg-intro">
          {doc.dek && <p className="fg-dek">{doc.dek}</p>}
          <div className="fg-introbody">
            <Prose sections={intro} />
          </div>
        </div>
      </header>
      <div className="fg-hero">
        <Pic doc={doc} n={0} ratio="21/8" caption />
        {doc.pullQuotes[0] && <div className="fg-sticker">{doc.pullQuotes[0]}</div>}
      </div>
      <div className="fg-grid" style={{ ["--cols" as string]: stops.length === 4 ? 4 : stops.length % 4 === 0 && stops.length % 3 !== 0 ? 4 : stops.length === 2 ? 2 : 3 }}>
        {stops.map((s, i) => (
          <article key={i} className={`fg-stop ${i % 4 === 1 ? "alt" : ""}`}>
            <div className="fg-page">{page0 + i}</div>
            <Pic doc={doc} n={i + 1} ratio={i % 3 === 0 ? "4/3" : "1/1"} />
            <div className="fg-label">{s.label}</div>
            <h3>{s.title}</h3>
            <p dangerouslySetInnerHTML={{ __html: s.body }} />
          </article>
        ))}
      </div>
      {notes.length > 0 && (
        <section className="fg-notes">
          <div className="fg-notes-h">Know before you go</div>
          <Prose sections={notes} />
        </section>
      )}
    </div>
  );
}

function blockText(b: Section["blocks"][number]): string {
  if (b.t === "p" || b.t === "quote") return b.html;
  if (b.t === "ul" || b.t === "ol") return b.items.join(" · ");
  return "";
}
