import { useState } from "react";
import { MODELS } from "../engine/ai";
import type { Settings } from "./storage";

export function SettingsPanel({ value, onSave, onClose }: { value: Settings; onSave: (s: Settings) => void; onClose: () => void }) {
  const [s, set] = useState(value);
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Settings">
        <h2>Settings</h2>

        <h3>Claude, as your editor</h3>
        <p className="note">
          Optional. With a key, Claude writes the headline, dek and pull quotes and tidies the structure. It's told never to add facts. The key stays in this
          browser's local storage and goes only to <code>api.anthropic.com</code>. Get one at <a href="https://platform.claude.com" target="_blank" rel="noreferrer">platform.claude.com</a>.
        </p>
        <label className="field">
          <span>Anthropic API key</span>
          <input type="password" value={s.apiKey} placeholder="sk-ant-…" onChange={(e) => set({ ...s, apiKey: e.target.value.trim() })} autoComplete="off" />
        </label>
        <label className="field">
          <span>Model</span>
          <select value={s.model} onChange={(e) => set({ ...s, model: e.target.value })}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>

        <h3>Pictures</h3>
        <div className="radios">
          {(
            [
              ["web", "Free web photos", "Openverse, then Wikimedia Commons. No key needed. Openly licensed, credited on the image."],
              ["unsplash", "Unsplash", "Better photos; needs a free Unsplash access key."],
              ["art", "Generated art only", "Abstract compositions in the layout's palette. Nothing leaves your browser."],
            ] as const
          ).map(([id, label, help]) => (
            <label key={id} className={`radio ${s.imageSource === id ? "on" : ""}`}>
              <input type="radio" name="img" checked={s.imageSource === id} onChange={() => set({ ...s, imageSource: id })} />
              <span>
                <b>{label}</b>
                <small>{help}</small>
              </span>
            </label>
          ))}
        </div>
        {s.imageSource === "unsplash" && (
          <label className="field">
            <span>Unsplash access key</span>
            <input value={s.unsplashKey} onChange={(e) => set({ ...s, unsplashKey: e.target.value.trim() })} autoComplete="off" />
          </label>
        )}

        <div className="modal-actions">
          {value.apiKey && (
            <button className="btn ghost" onClick={() => set({ ...s, apiKey: "" })}>
              Forget key
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" onClick={() => onSave(s)}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
