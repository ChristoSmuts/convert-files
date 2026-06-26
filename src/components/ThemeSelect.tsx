import { useEffect, useId, useRef, useState } from "react";
import type { AppSettings } from "../lib/types";

interface ThemeSelectProps {
  theme: AppSettings["theme"];
  onChange: (theme: AppSettings["theme"]) => void;
}

const THEME_OPTIONS: {
  value: AppSettings["theme"];
  label: string;
}[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function ThemeStyleIcon() {
  return (
    <svg
      className="theme-trigger-icon"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M9 2.5a6.5 6.5 0 0 0 0 13V2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function OptionIcon({ theme }: { theme: AppSettings["theme"] }) {
  if (theme === "light") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="2.75" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M8 1.5v1.75M8 12.75V14.5M1.5 8h1.75M12.75 8H14.5M3.3 3.3l1.24 1.24M11.46 11.46l1.24 1.24M3.3 12.7l1.24-1.24M11.46 4.54l1.24-1.24"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (theme === "dark") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M12.6 9.2a5 5 0 0 1-6.8-6.8 6.1 6.1 0 1 0 6.8 6.8Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="2.25"
        y="3.5"
        width="11.5"
        height="8"
        rx="1.1"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M5.75 13.25h4.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

export function ThemeSelect({ theme, onChange }: ThemeSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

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
    <div className="theme-popover" ref={rootRef}>
      <button
        type="button"
        className="theme-icon-btn"
        data-testid="theme-select"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label="Theme"
        title="Theme"
        onClick={() => setOpen((value) => !value)}
      >
        <ThemeStyleIcon />
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="theme-backdrop"
            aria-label="Close theme menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div
            id={menuId}
            className="theme-menu"
            role="menu"
            aria-label="Theme"
            data-testid="theme-menu"
          >
            {THEME_OPTIONS.map((option) => {
              const selected = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  className={`theme-menu-item ${selected ? "theme-menu-item-selected" : ""}`}
                  data-testid={`theme-option-${option.value}`}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <span className="theme-menu-icon">
                    <OptionIcon theme={option.value} />
                  </span>
                  <span>{option.label}</span>
                  {selected ? (
                    <svg
                      className="theme-menu-check"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 7 5.5 10 11.5 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
