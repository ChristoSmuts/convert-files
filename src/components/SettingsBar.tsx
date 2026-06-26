import { useEffect, useId, useRef, useState } from "react";
import type { AppSettings, ChunkSizePreset } from "../lib/types";

interface SettingsBarProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}

const CHUNK_LABELS: Record<ChunkSizePreset, string> = {
  small: "8K tokens",
  medium: "16K tokens",
  large: "32K tokens",
};

export function SettingsBar({ settings, onChange }: SettingsBarProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoutId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="settings-popover" ref={rootRef}>
      <button
        type="button"
        className="settings-trigger"
        aria-expanded={open}
        aria-controls={popoutId}
        data-testid="settings-trigger"
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          className="settings-trigger-icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 4.5h2M6 4.5h8M2 8h3M7 8h7M2 11.5h4M8 11.5h6"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="5" cy="4.5" r="1.25" fill="currentColor" />
          <circle cx="10" cy="8" r="1.25" fill="currentColor" />
          <circle cx="7" cy="11.5" r="1.25" fill="currentColor" />
        </svg>
        <span>Conversion options</span>
        <svg
          className={`settings-chevron ${open ? "settings-chevron-open" : ""}`}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 5.25 7 8.75l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="settings-backdrop"
            aria-label="Close conversion options"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div
            id={popoutId}
            className="settings-popout"
            role="dialog"
            aria-label="Conversion options"
            data-testid="settings-popout"
          >
            <div className="settings-popout-header">
              <p className="settings-popout-title">Conversion options</p>
              <button
                type="button"
                className="settings-close"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 3.5l7 7M10.5 3.5l-7 7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <div className="settings-bar" role="group" aria-label="Conversion options">
              <label className="setting">
                <span>Default format</span>
                <select
                  className="select-field"
                  value={settings.defaultFormat}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      defaultFormat: e.target.value as AppSettings["defaultFormat"],
                    })
                  }
                >
                  <option value="markdown">Markdown</option>
                  <option value="csv">CSV</option>
                  <option value="text">Plain text</option>
                  <option value="json">JSON</option>
                </select>
              </label>

              <label className="setting">
                <span>OCR language</span>
                <select
                  className="select-field"
                  value={settings.ocrLanguage}
                  onChange={(e) =>
                    onChange({ ...settings, ocrLanguage: e.target.value })
                  }
                >
                  <option value="eng">English</option>
                  <option value="deu">German</option>
                  <option value="fra">French</option>
                  <option value="spa">Spanish</option>
                </select>
              </label>

              <div className="settings-split-group">
                <label className="setting setting-check">
                  <input
                    type="checkbox"
                    className="checkbox-field"
                    checked={settings.splitForAi}
                    onChange={(e) =>
                      onChange({ ...settings, splitForAi: e.target.checked })
                    }
                  />
                  <span>Split for AI</span>
                </label>

                <label
                  className={`setting setting-dependent ${settings.splitForAi ? "" : "setting-disabled"}`}
                >
                  <span>Chunk size</span>
                  <select
                    className="select-field"
                    value={settings.chunkPreset}
                    disabled={!settings.splitForAi}
                    aria-disabled={!settings.splitForAi}
                    onChange={(e) =>
                      onChange({
                        ...settings,
                        chunkPreset: e.target.value as ChunkSizePreset,
                      })
                    }
                  >
                    {(Object.keys(CHUNK_LABELS) as ChunkSizePreset[]).map((key) => (
                      <option key={key} value={key}>
                        {CHUNK_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="setting setting-check">
                <input
                  type="checkbox"
                  className="checkbox-field"
                  checked={settings.forceOcr}
                  onChange={(e) =>
                    onChange({ ...settings, forceOcr: e.target.checked })
                  }
                />
                <span>Force OCR</span>
              </label>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
