// Eight layouts for a phone's half-screen pane under a video. Each opens with
// the headline inside the first ~375pt, then walks the video chapter by chapter.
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

const Foot = ({ doc }: P) => (
  <p className="pm-foot">
    {durationLine(doc)} · Tap a time to jump there
  </p>
);

/** Broadcast rundown: Swiss red and black, numbered segments. */
export function Rundown({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-rundown">
      <header>
        <div className="rd-top">
          <span className="rd-kick">{doc.kicker}</span>
          <span>{durationLine(doc)}</span>
        </div>
        <h1 style={hfit(doc.headline, 26, 21)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      <ol className="rd-list">
        {eachChapter(
          ch,
          (c, i) => (
            <li key={i} {...playing(c)}>
              <span className="rd-n">{pad(i + 1)}</span>
              <div>
                <Html as="h3" html={c.title} />
                <Html as="p" html={c.body} />
                <Times ranges={c.tail} />
              </div>
            </li>
          ),
          (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
        )}
      </ol>
      <Foot doc={doc} />
    </div>
  );
}

/** Burgundy Q&A pages: serif conversation with a pull quote. */
export function Conversation({ doc }: P) {
  const ch = chaptersOf(doc);
  const names = people(doc, 3);
  const q = doc.pullQuotes[0];
  return (
    <div className="pm p-convo">
      <header>
        <p className="cv-kick">{doc.kicker}</p>
        <h1 style={hfit(doc.headline, 31, 25)}>{doc.headline}</h1>
        {names.length > 1 && <p className="cv-names">{names.join(" · ")}</p>}
        <Dek doc={doc} />
        <ChapterBar doc={doc} />
      </header>
      <div className="cv-body">
        {eachChapter(
          ch,
          (c, i) => (
            <section key={i} {...playing(c)}>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
              {i === 1 && q && <blockquote>{q}</blockquote>}
            </section>
          ),
          (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
        )}
        <Foot doc={doc} />
      </div>
    </div>
  );
}

/** Late night: pop yellow, sticker names, punchy cards. */
export function LateNight({ doc }: P) {
  const ch = chaptersOf(doc);
  const names = people(doc, 5);
  return (
    <div className="pm p-late">
      <header>
        <p className="ln-kick">
          <span>{doc.kicker}</span>
          {videoOf(doc).source && <em>{videoOf(doc).source}</em>}
        </p>
        <h1 style={hfit(doc.headline, 33, 25)}>{doc.headline}</h1>
        {!!names.length && (
          <p className="ln-stickers">
            {names.map((n, i) => (
              <span key={n} className={`st s${i % 3}`}>
                {n}
              </span>
            ))}
          </p>
        )}
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      <div className="ln-cards">
        {eachChapter(
          ch,
          (c, i) => (
            <section key={i} className="ln-card" {...playing(c)}>
              <span className="ln-n">{i + 1}</span>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
            </section>
          ),
          (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
        )}
      </div>
      <Foot doc={doc} />
    </div>
  );
}

/** Swiss lessons with giant numerals. */
export function Lessons({ doc }: P) {
  const ch = chaptersOf(doc);
  return (
    <div className="pm p-lessons">
      <header>
        <p className="ls-kick">
          {doc.kicker} <b>{ch.length}</b>
        </p>
        <h1 style={hfit(doc.headline, 26, 21)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="ls-item" {...playing(c)}>
            <span className="ls-n">{pad(i + 1)}</span>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Album back cover: performer name huge, a numbered track list. */
export function Setlist({ doc }: P) {
  const v = videoOf(doc);
  const [name, rest] = splitName(doc.headline, videoOf(doc).lead);
  const tracks = v.tracks.length ? v.tracks : chaptersOf(doc).map((c) => ({ title: c.title.replace(/<[^>]+>/g, ""), ranges: c.ranges }));
  return (
    <div className="pm p-setlist">
      <header>
        <p className="sl-kick">
          {doc.kicker}
          {v.source && ` · ${v.source}`}
        </p>
        {name ? (
          <>
            <h1 className="sl-name">{name}</h1>
            <p className="sl-sub">{rest}</p>
          </>
        ) : (
          <h1 className="sl-head" style={hfit(doc.headline, 28, 22)}>{doc.headline}</h1>
        )}
      </header>
      <ol className="sl-tracks">
        {tracks.map((t, i) => {
          const r = t.ranges[0];
          return (
            <li key={i} data-t={r?.[0]} {...(r ? { "data-r": `${r[0]}-${r[1]}` } : {})}>
              <span className="sl-n">{pad(i + 1)}</span>
              <span className="sl-t">{t.title}</span>
              <span className="sl-dots" />
              <span className="sl-d">{r ? fmtTime(r[1] - r[0]) : ""}</span>
            </li>
          );
        })}
      </ol>
      <Dek doc={doc} className="dek sl-dek" />
      {v.tracks.length > 0 && (
        <div className="sl-notes">
          <h2>Liner notes</h2>
          {chaptersOf(doc).map((c, i) => (
            <p key={i} {...playing(c)}>
              <Html as="b" html={c.title} /> <Html html={c.body} /> <Times ranges={c.tail} max={2} />
            </p>
          ))}
        </div>
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Scene study: sand and rust, timecodes down a spine like a shot list. */
export function Scene({ doc }: P) {
  const ch = chaptersOf(doc);
  const names = people(doc, 4);
  return (
    <div className="pm p-scene">
      <header>
        <p className="sc-kick">{doc.kicker}</p>
        <h1 style={hfit(doc.headline, 24, 19)}>{doc.headline}</h1>
        <Dek doc={doc} />
        {names.length > 1 && <p className="sc-cast">With {names.join(", ")}</p>}
      </header>
      <ChapterBar doc={doc} />
      <div className="sc-spine">
        {eachChapter(
          ch,
          (c, i) => (
            <section key={i} {...playing(c)}>
              <span className="sc-tc" data-t={c.start >= 0 ? c.start : undefined}>
                {c.start >= 0 ? fmtTime(c.start) : pad(i + 1)}
              </span>
              <Html as="h3" html={c.title} />
              <Html as="p" html={c.body} />
              <Times ranges={c.tail} />
            </section>
          ),
          (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
        )}
      </div>
      <Foot doc={doc} />
    </div>
  );
}

const Plan = () => (
  <svg className="tr-plan" viewBox="0 0 28 28" aria-hidden>
    <rect x="2" y="2" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M2 18 A8 8 0 0 1 10 26" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <line x1="14" y1="2" x2="14" y2="12" stroke="currentColor" strokeWidth="2" />
  </svg>
);

/** House tour: room by room, with an index of the makers. */
export function Tour({ doc }: P) {
  const ch = chaptersOf(doc);
  const makers = people(doc, 14);
  return (
    <div className="pm p-tour">
      <header>
        <p className="tr-kick">{doc.kicker}</p>
        <h1 style={hfit(doc.headline, 26, 21)}>{doc.headline}</h1>
        <Dek doc={doc} />
      </header>
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="tr-room" {...playing(c)}>
            <p className="tr-label">
              <Plan /> Room {i + 1}
            </p>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
          </section>
        ),
        (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
      )}
      {makers.length > 2 && (
        <div className="tr-makers">
          <h2>Names in this tour</h2>
          <p>
            {makers.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </p>
        </div>
      )}
      <Foot doc={doc} />
    </div>
  );
}

/** Profile: the subject's name set huge, glossy black and red. */
export function Spotlight({ doc }: P) {
  const ch = chaptersOf(doc);
  const [name, rest] = splitName(doc.headline, videoOf(doc).lead);
  const v = videoOf(doc);
  const q = doc.pullQuotes[0];
  return (
    <div className="pm p-spot">
      <header>
        <p className="sp-kick">
          {doc.kicker}
          {v.source && ` · ${v.source}`}
        </p>
        {name ? (
          <>
            <h1 className="sp-name">{name}</h1>
            <p className="sp-rest">{rest}</p>
          </>
        ) : (
          <h1 className="sp-head" style={hfit(doc.headline, 30, 24)}>{doc.headline}</h1>
        )}
      </header>
      <Dek doc={doc} />
      <ChapterBar doc={doc} />
      {eachChapter(
        ch,
        (c, i) => (
          <section key={i} className="sp-ch" {...playing(c)}>
            <span className="sp-n">No. {i + 1}</span>
            <Html as="h3" html={c.title} />
            <Html as="p" html={c.body} />
            <Times ranges={c.tail} />
            {i === 1 && q && <blockquote>{q}</blockquote>}
          </section>
        ),
        (g) => <Html key={"g" + g} as="h2" className="pm-group" html={g} />,
      )}
      <Foot doc={doc} />
    </div>
  );
}
