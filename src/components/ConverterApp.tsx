import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AppSettings,
  ConversionJob,
  ConvertWorkerRequest,
  ConvertWorkerResponse,
  OutputFormat,
} from "../lib/types";
import { DEFAULT_SETTINGS } from "../lib/types";
import { detectCategory } from "../lib/detect";
import { getSizeTier, tierMessage } from "../lib/size-tiers";
import { downloadBatchZip, downloadResult } from "../lib/download";
import { convertOnMainThread, needsMainThreadConversion } from "../lib/conversion-runner";
import ConvertWorker from "../workers/convert.worker?worker";
import { DropZone } from "./DropZone";
import { FileQueue } from "./FileQueue";
import { PanelHeader } from "./PanelHeader";
import { PreviewPanel } from "./PreviewPanel";
import { SettingsBar } from "./SettingsBar";
import { ThemeSelect } from "./ThemeSelect";

const SETTINGS_KEY = "convert-files-settings";
const MAX_CONCURRENT_NORMAL = 2;
const MAX_CONCURRENT_VERY_LARGE = 1;

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function createJob(file: File, format: OutputFormat): ConversionJob {
  return {
    id: crypto.randomUUID(),
    file,
    format,
    status: "queued",
  };
}

export function ConverterApp() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [jobs, setJobs] = useState<ConversionJob[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const workersRef = useRef<Worker[]>([]);
  const startingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const resolved =
      settings.theme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : settings.theme;
    setTheme(resolved);
    document.documentElement.dataset.theme = resolved;
  }, [settings.theme]);

  const updateJob = useCallback((id: string, patch: Partial<ConversionJob>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }, []);

  const runJob = useCallback(
    async (job: ConversionJob) => {
      if (startingRef.current.has(job.id)) return;
      startingRef.current.add(job.id);

      const tier = getSizeTier(job.file.size);
      if (tier === "blocked") {
        updateJob(job.id, {
          status: "error",
          error: tierMessage("blocked") ?? "File too large",
        });
        startingRef.current.delete(job.id);
        return;
      }

      if (tier === "very_large") {
        const ok = window.confirm(
          `${job.file.name} is very large (${(job.file.size / (1024 * 1024)).toFixed(1)} MB). Conversion may take several minutes. Continue?`,
        );
        if (!ok) {
          updateJob(job.id, { status: "cancelled" });
          startingRef.current.delete(job.id);
          return;
        }
      }

      updateJob(job.id, {
        status: "processing",
        progress: { stage: "Starting", current: 0, total: 1 },
      });

      if (needsMainThreadConversion(job.file.name, job.file.type)) {
        try {
          const result = await convertOnMainThread(
            job,
            {
              ocrLanguage: settings.ocrLanguage,
              forceOcr: settings.forceOcr,
              splitForAi: settings.splitForAi,
              chunkPreset: settings.chunkPreset,
            },
            (jobId, progress) => updateJob(jobId, { progress }),
          );
          updateJob(job.id, {
            status: "done",
            result,
            progress: undefined,
          });
          setSelectedId((prev) => prev ?? job.id);
        } catch (error) {
          updateJob(job.id, {
            status: "error",
            error: error instanceof Error ? error.message : "Conversion failed",
          });
        } finally {
          startingRef.current.delete(job.id);
        }
        return;
      }

      const worker = new ConvertWorker();
      workersRef.current.push(worker);

      const buffer = await job.file.arrayBuffer();

      worker.onmessage = (event: MessageEvent<ConvertWorkerResponse>) => {
        const msg = event.data;
        if (msg.jobId !== job.id) return;

        if (msg.type === "progress") {
          updateJob(job.id, { progress: msg.progress });
        } else if (msg.type === "result") {
          updateJob(job.id, {
            status: "done",
            result: msg.result,
            progress: undefined,
          });
          setSelectedId((prev) => prev ?? job.id);
          worker.terminate();
          workersRef.current = workersRef.current.filter((w) => w !== worker);
          startingRef.current.delete(job.id);
        } else if (msg.type === "error") {
          updateJob(job.id, { status: "error", error: msg.message });
          worker.terminate();
          workersRef.current = workersRef.current.filter((w) => w !== worker);
          startingRef.current.delete(job.id);
        }
      };

      const request: ConvertWorkerRequest = {
        type: "convert",
        jobId: job.id,
        buffer,
        filename: job.file.name,
        mimeType: job.file.type,
        format: job.format,
        ocrLanguage: settings.ocrLanguage,
        forceOcr: settings.forceOcr,
        splitForAi: settings.splitForAi,
        chunkPreset: settings.chunkPreset,
      };

      worker.postMessage(request);
    },
    [settings, updateJob],
  );

  useEffect(() => {
    const processing = jobs.filter((j) => j.status === "processing").length;
    const hasVeryLarge = jobs.some(
      (j) => j.status === "processing" && getSizeTier(j.file.size) === "very_large",
    );
    const maxConcurrent = hasVeryLarge ? MAX_CONCURRENT_VERY_LARGE : MAX_CONCURRENT_NORMAL;
    const slots = maxConcurrent - processing;
    if (slots <= 0) return;

    const queued = jobs.filter((j) => j.status === "queued");
    queued.slice(0, slots).forEach((job) => {
      void runJob(job);
    });
  }, [jobs, runJob]);

  const enqueueFiles = useCallback(
    (files: FileList | File[]) => {
      const list = Array.from(files);
      const newJobs = list.map((file) => {
        const category = detectCategory(file.name, file.type);
        let format: OutputFormat = settings.defaultFormat;
        if (category === "spreadsheet" || category === "data") {
          format = settings.defaultFormat === "json" ? "json" : "csv";
        } else if (category === "image") {
          format = settings.defaultFormat === "csv" ? "markdown" : settings.defaultFormat;
        }
        return createJob(file, format);
      });

      setJobs((prev) => [...prev, ...newJobs]);
      setSelectedId((prev) => prev ?? newJobs[0]?.id ?? null);
    },
    [settings.defaultFormat],
  );

  const selectedJob = jobs.find((j) => j.id === selectedId) ?? jobs[jobs.length - 1];
  const doneJobs = jobs.filter((j) => j.status === "done" && j.result);

  return (
    <div className="app-shell" data-theme={theme} data-testid="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path
                d="M4 3h9l5 5v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <path d="M13 3v5h5" stroke="currentColor" strokeWidth="1.25" />
              <path
                d="M6 11h8M6 14h6"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <p className="brand-eyebrow">Local file converter</p>
            <h1>Convert Files</h1>
            <p className="brand-tagline">
              Turn documents into Markdown, CSV, and text models can actually read.
            </p>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-toolbar">
            <SettingsBar settings={settings} onChange={setSettings} />
            <ThemeSelect
              theme={settings.theme}
              onChange={(theme) => setSettings({ ...settings, theme })}
            />
          </div>
        </div>
      </header>

      <main className="app-main" id="main-content">
        <section className="panel panel-queue" aria-labelledby="queue-heading">
          <PanelHeader
            eyebrow="Input"
            title="Files"
            hint="Add one or many — conversion runs locally."
          />
          <h2 id="queue-heading" className="sr-only">
            File queue
          </h2>
          <DropZone onFiles={enqueueFiles} />
          <FileQueue
            jobs={jobs}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRemove={(id) => {
              setJobs((prev) => prev.filter((j) => j.id !== id));
              startingRef.current.delete(id);
            }}
            onFormatChange={(id, format) => updateJob(id, { format })}
            onDownload={(job) => job.result && downloadResult(job.result)}
          />
          {doneJobs.length > 1 && (
            <button
              type="button"
              className="btn btn-secondary btn-block"
              data-testid="batch-download"
              onClick={() => void downloadBatchZip(doneJobs.map((j) => j.result!))}
            >
              Download all as ZIP ({doneJobs.length})
            </button>
          )}
        </section>

        <section className="panel panel-preview" aria-labelledby="preview-heading">
          <PanelHeader
            eyebrow="Output"
            title="Readable preview"
            hint="Token estimate and model-ready checks appear after conversion."
          />
          <h2 id="preview-heading" className="sr-only">
            Conversion preview
          </h2>
          <PreviewPanel job={selectedJob} />
        </section>
      </main>
    </div>
  );
}
