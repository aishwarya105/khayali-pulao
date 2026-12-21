import { useDeferredValue, useMemo, useState } from "react";
import { analyze } from "../engine/analyze";
import { VIDEO_SAMPLES } from "../videoSamples";
import { autoPane, autoPanes, PANE_LAYOUTS, type PanePick } from "./index";
import { Phone } from "./Phone";
import "./phone.css";

/** Every video summary in a phone, side by side, with your own text first if you paste some. */
export default function PhoneGallery() {
  const [layout, setLayout] = useState("auto");
  const [mode, setMode] = useState<"after" | "before">("after");
  const [own, setOwn] = useState("");
  const ownText = useDeferredValue(own);
  const docs = useMemo(() => VIDEO_SAMPLES.map((s) => ({ ...s, doc: analyze(s.text, "") })), []);
  const ownDoc = useMemo(() => (ownText.trim() ? analyze(ownText, "") : null), [ownText]);
  const autos = useMemo(() => autoPanes(docs.map((d) => d.doc)), [docs]);
  const chosen = (d: ReturnType<typeof analyze>, auto: PanePick, i: number): PanePick =>
    layout === "auto" ? auto : { layout: PANE_LAYOUTS.find((l) => l.id === layout)!, tone: i % 2 };
  const ownPick = ownDoc && chosen(ownDoc, autoPane(ownDoc), 0);

  return (
    <div className="gallery">
      <div className="g-intro">
        <h1>Video summaries, on a phone</h1>
        <p>
          Each phone shows the room a summary really gets: the video takes the top third, and the answer sheet leaves about 390×375 points for reading.
          Auto picks from sixteen layouts: the kind of video narrows it to a few, and videos of the same kind rotate through them. Tap a time to move the playhead, and switch a phone to <b>Plain</b> to compare it with
          the answer as it reads today.
        </p>
        <div className="g-controls">
          <label>
            Layout
            <select value={layout} onChange={(e) => setLayout(e.target.value)}>
              <option value="auto">Auto (rotates by kind of video)</option>
              {PANE_LAYOUTS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}: {l.tagline}
                </option>
              ))}
            </select>
          </label>
          <div className="g-seg" role="group" aria-label="Show">
            <button className={mode === "after" ? "on" : ""} onClick={() => setMode("after")}>
              Magazine
            </button>
            <button className={mode === "before" ? "on" : ""} onClick={() => setMode("before")}>
              Plain
            </button>
          </div>
        </div>
        <details className="g-own">
          <summary>Try your own summary</summary>
          <textarea value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Paste a summary with timestamps like (1:29-2:27)…" />
        </details>
      </div>
      <div className="g-grid">
        {ownDoc && (
          <figure className="g-cell">
            <Phone doc={ownDoc} text={ownText} layout={ownPick!.layout} tone={ownPick!.tone} mode={mode} />
            <figcaption>
              <b>Your text</b> · {ownPick!.layout.name}
            </figcaption>
          </figure>
        )}
        {docs.map(({ id, text, doc }, i) => {
          const p = chosen(doc, autos[i], i);
          return (
            <figure className="g-cell" key={id}>
              <Phone doc={doc} text={text} layout={p.layout} tone={p.tone} mode={mode} />
              <figcaption>
                <b>#{i + 1}</b> · {p.layout.name}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
