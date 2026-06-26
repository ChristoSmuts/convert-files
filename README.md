# Convert Files

Local-first browser app that converts PDF, Word, Excel, PowerPoint, images, and more into **AI-readable** formats — Markdown, CSV, plain text, and JSON. Files never leave your device.

Built with [Astro](https://astro.build), [Bun](https://bun.sh), and client-side libraries (`docmarrow`, `tesseract.js`).

## Privacy

- All conversion runs **in your browser** — most formats in Web Workers; PDF uses the main thread (PDF.js requirement)
- No uploads, no cloud, no database
- Optional settings stored in `localStorage` only

## Supported formats

| Input | Output options |
|-------|----------------|
| PDF, DOCX, PPTX, HTML | Markdown, text, JSON, CSV (tables) |
| XLSX, XLS, CSV, TSV | CSV, Markdown tables |
| PNG, JPG, WEBP | Markdown / text (OCR) |
| TXT, MD, RST, JSON | Passthrough / normalized |

Scanned PDFs and images use **Tesseract OCR** when text extraction is insufficient.

## Large files (25 MB+)

- **25–100 MB:** Warning shown; processing uses batched strategies where possible
- **100 MB+:** Confirmation required; one heavy job at a time
- **500 MB+:** Blocked (browser memory limits)
- **Split for AI:** Large outputs split into semantic chunks with `manifest.json` in a ZIP

## Commands

```bash
bun install
bun run dev      # http://localhost:4321
bun run build
bun run preview
bun test           # unit tests
bun run test:e2e   # Playwright UI tests (build + preview server)
```

## Project structure

```
src/
  components/     React UI island
  lib/            Detection, chunking, converters
  workers/        Off-main-thread conversion
public/
  pdf.worker.min.mjs   Copied on postinstall
```

## SQLite / persistence

Not required for v1. Future options:

- `localStorage` — user preferences (already used)
- `IndexedDB` — conversion history (phase 2)
- Server + SQLite — only if you add a backend later

## Design skills

UI development follows project skills from [Taste Skill](https://www.tasteskill.dev/), [ui-ux-pro-max](https://www.skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max), and Anthropic `frontend-design`.

## License

MIT
