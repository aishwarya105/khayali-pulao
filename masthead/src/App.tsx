import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { analyze } from "./engine/analyze";
import { describeError, editorialize } from "./engine/ai";
import type { EditorialDoc } from "./engine/types";
import { SAMPLES } from "./samples";
import { ImagesContext } from "./templates/kit";
import { byId, recommend, TEMPLATES } from "./templates";
import { decodeSnapshot, encodeSnapshot, loadDraft, loadSettings, saveDraft, saveSettings, type Edits, type Settings } from "./ui/storage";
import { SettingsPanel } from "./ui/SettingsPanel";
import PhoneGallery from "./pane/PhoneGallery";

/** Hosted demo build: no network calls, so no photo search, Claude, share links or print. */
const DEMO = import.meta.env.VITE_DEMO === "1";

const initial = (() => {
  const shared = decodeSnapshot(location.hash);
  if (shared) return { snap: shared, shared: true };
  const draft = loadDraft();
  const s = SAMPLES[0];
  return { snap: draft ?? { v: 1 as const, text: s.text, prompt: s.prompt, tpl: "auto" }, shared: false };
})();

export default function App() {
  const [text, setText] = useState(initial.snap.text);
  const [prompt, setPrompt] = useState(initial.snap.prompt);
  const [tpl, setTpl] = useState(initial.snap.tpl || "auto");
  const [aiDoc, setAiDoc] = useState<EditorialDoc | null>(initial.snap.doc ?? null);
  const [edits, setEdits] = useState<Edits>(initial.snap.edits ?? {});
  const [images, setImages] = useState<Record<string, string>>(initial.snap.images ?? {});
  const [shuffles, setShuffles] = useState<Record<string, number>>({});
  const [settings, setSettings] = useState<Settings>(loadSettings);
  // #phones shows every video summary in a phone mock-up.
  const [phones, setPhones] = useState(() => location.hash === "#phones");
  useEffect(() => {
    const on = () => setPhones(location.hash === "#phones");
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const goPhones = (v: boolean) => {
    setPhones(v);
    try {
      history.replaceState(null, "", v ? "#phones" : location.pathname + location.search);
    } catch {
      /* sandboxed frames may refuse; the view still switches */
    }
  };
  const [showSettings, setShowSettings] = useState(false);
  const [reading, setReading] = useState(initial.shared);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const abort = useRef<AbortController | null>(null);

  const dText = useDeferredValue(text);
  const dPrompt = useDeferredValue(prompt);
  const offline = useMemo(() => analyze(dText, dPrompt), [dText, dPrompt]);
  const base = aiDoc ?? offline;
  const doc: EditorialDoc = useMemo(
    () => ({ ...base, headline: edits.headline ?? base.headline, dek: edits.dek ?? base.dek, kicker: edits.kicker ?? base.kicker }),
    [base, edits],
  );

  const suggested = useMemo(() => recommend(doc.kind), [doc.kind]);
  const active = (tpl !== "auto" && byId(tpl)) || suggested[0];
  const Template = active.component;

  // Persist the working draft locally; shared links are opened read-only first.
  useEffect(() => {
    if (reading && initial.shared) return;
    const t = setTimeout(() => saveDraft({ v: 1, text, prompt, tpl, doc: aiDoc, edits, images }), 400);
    return () => clearTimeout(t);
  }, [text, prompt, tpl, aiDoc, edits, images, reading]);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  };

  const onText = (v: string) => {
    setText(v);
    setAiDoc(null);
    setEdits({});
    setImages({});
  };

  const loadSample = (id: string) => {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    setPrompt(s.prompt);
    onText(s.text);
    setTpl("auto");
  };

  const runClaude = useCallback(async () => {
    if (!settings.apiKey) {
      setShowSettings(true);
      return;
    }
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true);
    setError("");
    try {
      const d = await editorialize(text, prompt, { apiKey: settings.apiKey, model: settings.model }, ac.signal);
      setAiDoc(d);
      setEdits({});
      setTpl("auto");
    } catch (e) {
      if (!ac.signal.aborted) setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }, [settings, text, prompt]);

  const share = async () => {
    const url = `${location.origin}${location.pathname}#s=${encodeSnapshot({ v: 1, text, prompt, tpl: active.id, doc: aiDoc, edits, images })}`;
    try {
      await navigator.clipboard.writeText(url);
      flash(url.length > 8000 ? "Link copied (it's long: some chat apps may cut it)" : "Share link copied");
    } catch {
      prompt_(url);
    }
  };

  const imgCtx = useMemo(
    () => ({
      source: settings.imageSource,
      unsplashKey: settings.unsplashKey,
      overrides: images,
      setOverride: (slot: string, url: string | null) =>
        setImages((m) => {
          const n = { ...m };
          if (url) n[slot] = url;
          else delete n[slot];
          return n;
        }),
      shuffles,
      shuffle: (slot: string) => setShuffles((m) => ({ ...m, [slot]: (m[slot] ?? 0) + 1 })),
      editable: !reading,
    }),
    [settings.imageSource, settings.unsplashKey, images, shuffles, reading],
  );

  const ordered = [...suggested, ...TEMPLATES.filter((t) => !suggested.includes(t))];

  return (
    <div className={`app ${reading ? "is-reading" : ""}`}>
      <header className="bar" data-noprint>
        <div className="brand">
          <span className="logo">Masthead</span>
          <span className="tag">text → magazine</span>
        </div>
        <div className="bar-actions">
          <button className={`btn ${phones ? "" : "ghost"}`} onClick={() => goPhones(!phones)}>
            {phones ? "Back to studio" : "Phone preview"}
          </button>
          {phones ? null : reading ? (
            <button className="btn" onClick={() => setReading(false)}>
              Open in editor
            </button>
          ) : (
            <button className="btn ghost" onClick={() => setReading(true)}>
              Reader view
            </button>
          )}
          {!DEMO && !phones && (
            <>
              <button className="btn ghost" onClick={share}>
                Share link
              </button>
              <button className="btn ghost" onClick={() => window.print()}>
                Print / PDF
              </button>
              <button className="btn ghost icon" title="Settings" onClick={() => setShowSettings(true)}>
                ⚙
              </button>
            </>
          )}
        </div>
      </header>

      {phones ? (
        <div className="work gal-wrap">
          <PhoneGallery />
        </div>
      ) : (
      <div className="work">
        {!reading && (
          <aside className="panel" data-noprint>
            <label className="field">
              <span>Samples</span>
              <select value="" onChange={(e) => loadSample(e.target.value)}>
                <option value="">Load an example…</option>
                {SAMPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}: {s.prompt.slice(0, 48)}
                    {s.prompt.length > 48 ? "…" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>
                What was asked <em>(optional, helps the headline)</em>
              </span>
              <input value={prompt} onChange={(e) => (setPrompt(e.target.value), setAiDoc(null))} placeholder="e.g. Plan me 4 days in Kyoto" />
            </label>
            <label className="field grow">
              <span>
                The reply <em>(paste markdown or plain text)</em>
              </span>
              <textarea value={text} onChange={(e) => onText(e.target.value)} spellCheck={false} placeholder="Paste a wall of text from Claude or any chatbot…" />
            </label>

            {DEMO ? (
              <p className="hint">
                This hosted demo lays text out offline, with generated art in place of photos. Run Masthead yourself to get photo search, share
                links, print to PDF and editing by Claude.
              </p>
            ) : (
            <div className="ai">
              <button className="btn primary" onClick={runClaude} disabled={busy || !text.trim()}>
                {busy ? "Editing…" : aiDoc ? "✦ Re-edit with Claude" : "✦ Edit with Claude"}
              </button>
              {busy && (
                <button className="btn ghost" onClick={() => abort.current?.abort()}>
                  Stop
                </button>
              )}
              {aiDoc && !busy && (
                <button className="btn ghost" onClick={() => setAiDoc(null)}>
                  Use offline layout
                </button>
              )}
              <p className="hint">
                {aiDoc
                  ? "Edited by Claude: headline, dek, pull quotes and structure."
                  : settings.apiKey
                    ? "Layout is live and offline. Claude can write the headline, dek and pull quotes, and tidy the structure."
                    : "Layout works offline. Add your Anthropic API key in Settings and Claude will write the headline, dek and pull quotes."}
              </p>
              {error && <p className="err">{error}</p>}
            </div>
            )}

            <details className="tweaks">
              <summary>Fine-tune the headline</summary>
              <label className="field">
                <span>Kicker</span>
                <input value={doc.kicker} onChange={(e) => setEdits({ ...edits, kicker: e.target.value })} />
              </label>
              <label className="field">
                <span>Headline</span>
                <input value={doc.headline} onChange={(e) => setEdits({ ...edits, headline: e.target.value })} />
              </label>
              <label className="field">
                <span>Dek</span>
                <textarea rows={3} value={doc.dek} onChange={(e) => setEdits({ ...edits, dek: e.target.value })} />
              </label>
            </details>
            <p className="detected">
              Reads as <b>{doc.kind}</b> · {doc.wordCount} words · {doc.pullQuotes.length} pull quotes · {doc.stats.length} stats
            </p>
          </aside>
        )}

        <main className="desk">
          {!reading && (
            <nav className="strip" data-noprint>
              <button className={`chip ${tpl === "auto" ? "on" : ""}`} onClick={() => setTpl("auto")} title="Pick the best layout for this text">
                <span className="sw auto">★</span>
                <span>
                  <b>Auto</b>
                  <small>{suggested[0].name}</small>
                </span>
              </button>
              {ordered.map((t) => (
                <button key={t.id} className={`chip ${tpl === t.id ? "on" : ""}`} onClick={() => setTpl(t.id)} title={`${t.tagline}. Inspired by ${t.inspiredBy}.`}>
                  <span className="sw" style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 0 45%, ${t.swatch[2]} 45% 70%, ${t.swatch[1]} 70%)` }} />
                  <span>
                    <b>{t.name}</b>
                    <small>{suggested.includes(t) ? "Suggested" : t.inspiredBy}</small>
                  </span>
                </button>
              ))}
            </nav>
          )}
          <div className="sheet-wrap">
            <ImagesContext.Provider value={imgCtx}>
              <div className="sheet" key={active.id}>
                <Template doc={doc} />
              </div>
            </ImagesContext.Provider>
            <p className="colophon" data-noprint>
              Layout: {active.name}, inspired by {active.inspiredBy}. Images: {settings.imageSource === "art" ? "generated art" : "Openverse / Wikimedia Commons (hover an image to swap or upload your own)"}.
            </p>
          </div>
        </main>
      </div>
      )}

      {showSettings && (
        <SettingsPanel
          value={settings}
          onClose={() => setShowSettings(false)}
          onSave={(s) => {
            setSettings(s);
            saveSettings(s);
            setShowSettings(false);
          }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function prompt_(url: string) {
  window.prompt("Copy this link:", url);
}
