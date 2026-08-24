# Convert Files

Turn PDFs, Word docs, spreadsheets, and images into **plain text your AI can actually read** — on your computer, in your browser. Nothing gets uploaded to the cloud.

---

## Why use this?

Many AI tools (ChatGPT, Claude, Gemini, and others) work best with **text**. If you paste a PDF or drop a Word file in, the AI often:

- Can’t read the file properly (especially “text-only” models)
- Spends time trying to interpret or convert it for you
- May miss tables, scanned pages, or fine print

**Convert Files does that work upfront, locally.** You get clean Markdown, CSV, or plain text ready to copy, paste, or upload — so the AI can focus on *your* question, not on decoding the file.

**Good for:**

- Designers and researchers prepping documents for AI summaries or analysis  
- Anyone using a **text-only** AI that won’t accept PDFs or images  
- Large documents you want split into smaller, model-sized pieces  
- Privacy-sensitive files you don’t want to send to a third-party converter  

---

## What happens to your files?

Everything runs **in your browser on your machine**. Your files are not sent to our servers — there are no servers for conversion. Optional settings (like theme or default format) are saved only in your browser.

---

## How to prepare files for an AI (simple workflow)

### 1. Open the app locally

Follow [Run it on your computer](#run-it-on-your-computer) below, then open the link it gives you (usually `http://localhost:4321`).

### 2. Add your files

- Drag files onto the drop zone, or click to choose them from your computer  
- You can add **one file or many at once**  

**Supported inputs include:** PDF, Word (`.docx`), PowerPoint (`.pptx`), Excel (`.xlsx` / `.xls`), CSV, images (`.png`, `.jpg`, `.webp`), HTML, and plain text / Markdown.

### 3. Pick how you want the output

For each file you can choose:

| Format | Best when… |
|--------|------------|
| **Markdown** | Notes, reports, docs you want the AI to read with headings and structure |
| **CSV** | Spreadsheets and tables |
| **Plain text** | Simplest possible text — good for strict text-only tools |
| **JSON** | Structured data or technical pipelines |

Use **Conversion options** (top right) to set defaults for new files.

### 4. Wait for conversion

A status badge on each file shows progress. Scanned PDFs and photos use **OCR** (optical character recognition) to read text from images.

### 5. Preview and download

- The right panel shows a **preview** and a quick “model-ready” check (size, warnings)  
- Click **Download** on a file, or **Download all as ZIP** when several are done  

### 6. Give the text to your AI

- Copy from the preview, or open the downloaded file in any text editor  
- Paste into your AI chat or upload the `.md` / `.txt` / `.csv` file if your tool allows it  

**Tip:** Text-only models can’t see PDFs or images. Converting first is the reliable path.

---

## Split for AI (optional, for long documents)

Long outputs can be too big for one AI message. Turn on **Split for AI** in Conversion options when you want the app to:

1. Convert the full document  
2. Cut the result into **smaller parts** at sensible breaks (e.g. headings), not random mid-sentence cuts  
3. Package parts plus a small **manifest** (a table of contents for the parts) in a ZIP  

**Chunk size** (8K / 16K / 32K tokens) controls how big each part is. Only matters when Split for AI is on.

**Rough guide:**

| Situation | Suggestion |
|-----------|------------|
| Short memo, one-page PDF | Split for AI **off** — one file is enough |
| Long report, book chapter, big export | Split for AI **on** — easier to paste part by part |
| Very large source file (25 MB+) | Split is recommended when enabled in settings |

This saves the AI from hitting context limits and saves you from waiting while it struggles with a huge paste.

---

## Run it on your computer

You need two free tools once; after that, it’s a few commands.

### Step 1 — Install Bun

Bun is a small runtime that installs dependencies and starts the app.

1. Go to [https://bun.sh](https://bun.sh)  
2. Follow the install steps for **Windows**, **Mac**, or **Linux**  
3. Open **Terminal** (Mac/Linux) or **PowerShell** (Windows) and check it works:

```bash
bun --version
```

You should see a version number (e.g. `1.2.x`).

### Step 2 — Get the project

If you haven’t already, clone the repo:

```bash
git clone https://github.com/ChristoSmuts/convert-files.git
cd convert-files
```

Or open the folder you already downloaded in your terminal.

### Step 3 — Install and start

From the project folder:

```bash
bun install
bun run dev
```

The terminal will show a local address, usually:

**http://localhost:4321**

Open that in Chrome, Edge, or Firefox. The app is ready.

### Step 4 — Stop the app

In the terminal, press **Ctrl + C** to stop the dev server when you’re done.

### If something goes wrong

| Problem | Try this |
|---------|----------|
| `bun: command not found` | Install Bun from [bun.sh](https://bun.sh) and restart your terminal |
| Port already in use | Close other dev servers or restart your computer |
| PDF or OCR seems stuck | Large scans take longer; keep the tab open |
| Browser shows an old version | Hard refresh: **Ctrl + Shift + R** (Windows) or **Cmd + Shift + R** (Mac) |

---

## Using the interface (quick tour)

| Area | What it does |
|------|----------------|
| **Drop zone** | Add files |
| **File list (left)** | See status, change output format, download, remove |
| **Preview (right)** | Read converted text and check if it looks ready for an AI |
| **Conversion options** | Default format, OCR language, Split for AI, Force OCR |
| **Theme** (icon, top right) | Light / dark / system appearance |

**Force OCR** — Use when a PDF is scanned or the normal text extraction looks wrong.

---

## Large files

| Size | What to expect |
|------|----------------|
| Under 25 MB | Normal speed for most files |
| 25–100 MB | May take a minute; splitting recommended if Split for AI is on |
| 100–500 MB | You’ll be asked to confirm; one heavy file at a time |
| Over 500 MB | Not supported (browser memory limits) |

---

## For developers

<details>
<summary>Commands, stack, and project layout</summary>

**Stack:** [Astro](https://astro.build), [Bun](https://bun.sh), React, Tailwind — client-side conversion via `docmarrow`, `pdfjs-dist`, `tesseract.js`.

```bash
bun install
bun run dev          # http://localhost:4321
bun run build        # production build → dist/
bun run preview      # serve production build
bun test             # unit tests
bun run test:e2e     # Playwright UI tests
```

```
src/
  components/     UI (React island)
  lib/            Detection, chunking, converters
  workers/        Background conversion (non-PDF)
public/
  pdf.worker.min.mjs
```

Design skills used during UI work live in `.agents/skills/` — see [SKILLS.md](./SKILLS.md).

**Deployment:** pushes to `master` build and publish to GitHub Pages via
[.github/workflows/deploy.yml](.github/workflows/deploy.yml). The site is a project page,
so `astro.config.mjs` sets `base: "/convert-files"` — local `bun run preview` and the
Playwright tests therefore serve at `http://localhost:4321/convert-files/`. Enable it once
under **Settings → Pages → Source: GitHub Actions**.

</details>

---

## License

MIT
