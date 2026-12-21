// Eight more phone-pane layouts, so videos of the same kind don't all look alike.
// Each one borrows from a different mood board: a fashion cover, a riso zine,
// barber-shop numerals, a contents page, a literary folio, velvet evening pages,
// a giant-letter travel essay and a planner.
import { fmtTime } from "../engine/timecode";
import type { EditorialDoc } from "../engine/types";
import { ChapterBar, chaptersOf, durationLine, eachChapter, hfit, Html, pad, people, playing, splitName, Times, videoOf } from "./kit";

type P = { doc: EditorialDoc };

const Dek = ({ doc, className = "dek" }: P & { className?: string }) =>
  doc.dek ? (
    <p className={className}>
      {doc.dek} <Times ranges={videoOf(doc).leadRanges} max={2} />
    </p>
  ) : null;

const Foot = ({ doc }: P) => <p className="pm-foot">{durationLine(doc)} · Tap a time to jump there</p>;

const group = (g: string) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />;

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
const plain = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENT[e]);

/** Fashion cover: a Didone masthead, the headline as the cover line, chapters as cover lines. */
export function Cover({ doc }: P) {
  const ch = chaptersOf(doc);
  const v = videoOf(doc);
  const [name, rest] = splitName(doc.headline, v.lead);
  return (
    <div className="pm p-cover">
      <header>
        <div className="cvr-mast">
          <span>{v.source && v.source.length <= 14 ? v.source : "The Watch"}</span>
          <b>{doc.kicker}</b>
        </div>
        {name ? (
          <>
            <h1 className="cvr-name">{name}</h1>
            <p className="cvr-rest">{rest}</p>
          </>
        ) : (
          <h1 style={hfit(doc.headline, 32, 25)}>{doc.headline}</h1>
        )}
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      <ul className="cvr-lines">
        {eachChapter(
          ch,
          (c, i) => (
            <li key={i} {...playing(c)}>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
            </li>
          ),
          group,
        )}
      </ul>
      <Foot doc={doc} />
    </div>
  );
}

/** Riso zine: pink and blue overprint, taped-on labels, a marker scrawl. */
export function Riso({ doc }: P) {
  const ch = chaptersOf(doc);
  const names = people(doc, 4).filter((n) => !doc.headline.includes(n));
  return (
    <div className="pm p-riso">
      <header>
        <p className="rs-kick">
          <span className="tape">{doc.kicker}</span>
          {videoOf(doc).source && <span className="rs-src">{videoOf(doc).source}</span>}
        </p>
        <h1 style={hfit(doc.headline, 25, 18)} data-text={doc.headline}>
          {doc.headline}
        </h1>
        {names.length > 0 && <p className="rs-names">feat. {names.join(" + ")}</p>}
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className={`rs-item r${i % 3}`} {...playing(c)}>
            <span className="rs-n">{i + 1}</span>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Barber-shop numerals: each chapter under a huge outlined number, condensed caps. */
export function Numerals({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-num">
      <header>
        <p className="nm-kick">
          <span>{doc.kicker}</span>
          <span>{pad(ch.length)} parts</span>
        </p>
        <h1 style={hfit(doc.headline, 40, 30)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="nm-item" {...playing(c)}>
            <span className="nm-n">{pad(i + 1)}</span>
            <div>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
            </div>
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Contents page: the headline as a masthead word, chapters as a table of contents with times as page numbers. */
export function Contents({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-toc">
      <header>
        <p className="tc-word">Contents</p>
        <h1 style={hfit(doc.headline, 23, 19)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ol className="tc-list">
        {ch.map((c, i) => (
          <li key={i} data-t={c.start >= 0 ? c.start : undefined}>
            <span className="tc-t">{plain(c.title)}</span>
            <span className="tc-p">{c.start >= 0 ? fmtTime(c.start) : pad(i + 1)}</span>
          </li>
        ))}
      </ol>
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="tc-sec" {...playing(c)}>
            <p className="tc-lab">
              {pad(i + 1)} <span>/</span> {pad(ch.length)}
            </p>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Literary folio: ivory and forest green, a drop cap, a running folio line. */
export function Folio({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-folio">
      <header>
        <p className="fo-run">
          <span>{doc.kicker}</span>
          <span>{videoOf(doc).source || "Notes"}</span>
        </p>
        <h1 style={hfit(doc.headline, 29, 23)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="fo-sec" {...playing(c)}>
            <p className="fo-lab">§ {i + 1}</p>
            <Html as="h3" html={c.title} />
            <Html as="p" className={i === 0 ? "fo-drop" : ""} html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Velvet: deep plum evening pages, gold rules, a blackletter flourish. */
export function Velvet({ doc }: P) {
  const ch = chaptersOf(doc);
  const names = people(doc, 3);
  const q = doc.pullQuotes[0];
  return (
    <div className="pm p-velvet">
      <header>
        <p className="vv-mark">{(videoOf(doc).source || doc.kicker).slice(0, 18)}</p>
        <h1 style={hfit(doc.headline, 30, 24)}>{doc.headline}</h1>
        {names.length > 1 && <p className="vv-names">{names.join("  ·  ")}</p>}
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="vv-sec" {...playing(c)}>
            <p className="vv-n">{["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i] ?? i + 1}</p>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
            {i === 0 && q && <blockquote>“{q}”</blockquote>}
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Travel essay: one giant initial behind the headline, airy serif, sky blue. */
export function Latitude({ doc }: P) {
  const ch = chaptersOf(doc);
  const letter = doc.headline.replace(/^[^A-Za-z]+/, "").charAt(0).toUpperCase();
  return (
    <div className="pm p-lat">
      <header>
        <span className="lt-big" aria-hidden>
          {letter}
        </span>
        <p className="lt-kick">{doc.kicker}</p>
        <h1 style={hfit(doc.headline, 30, 24)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} label={false} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="lt-sec" {...playing(c)}>
            <p className="lt-lab">
              <span>{pad(i + 1)}</span>
              {c.start >= 0 && <span data-t={c.start}>{fmtTime(c.start)}</span>}
            </p>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        group,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Planner page: dotted grid, a handwritten title, a checkbox for each chapter. */
export function Planner({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-plan">
      <header>
        <p className="pl-kick">
          <span>{doc.kicker}</span>
          <span>{durationLine(doc)}</span>
        </p>
        <h1 style={hfit(doc.headline, 30, 24)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      <div className="pl-cards">
        {eachChapter(
          ch,
          (c, i) => (
            <section key={i} className="pl-card" {...playing(c)}>
              <p className="pl-top">
                <span className="pl-box" aria-hidden />
                <span>Note {i + 1}</span>
              </p>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
            </section>
          ),
          group,
        )}
      </div>
      <Foot doc={doc} />
    </div>
  );
}
