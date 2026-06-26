import type { ConversionJob } from "../lib/types";
import { estimateTokens } from "../lib/size-tiers";
import { buildChunkPreview } from "../lib/download";
import { ChunkPreview } from "./ChunkPreview";

interface PreviewPanelProps {
  job?: ConversionJob;
}

export function PreviewPanel({ job }: PreviewPanelProps) {
  if (!job) {
    return (
      <div className="preview-empty" data-testid="preview-empty">
        <p className="preview-empty-lead">Nothing to preview yet</p>
        <p>Upload a file to see its AI-readable output here.</p>
      </div>
    );
  }

  if (job.status === "queued" || job.status === "processing") {
    return (
      <div className="preview-empty preview-working" data-testid="preview-empty">
        <p className="preview-empty-lead">Converting</p>
        <p>
          <span className="preview-filename">{job.file.name}</span>
          {job.progress ? ` — ${job.progress.stage}` : "…"}
        </p>
      </div>
    );
  }

  if (job.status === "error") {
    return (
      <div className="preview-empty preview-error" data-testid="preview-empty">
        <p className="preview-empty-lead">Conversion failed</p>
        <p>{job.error}</p>
      </div>
    );
  }

  if (!job.result) {
    return null;
  }

  const { result } = job;
  const tokens = estimateTokens(result.stats.charCount);
  const hasChunks = result.chunks && result.chunks.length > 1;
  const previewContent = hasChunks
    ? buildChunkPreview(result.chunks)
    : result.content.length > 50_000
      ? `${result.content.slice(0, 50_000)}\n\n… [preview truncated]`
      : result.content;

  const modelReady =
    result.warnings.length === 0 &&
    result.stats.charCount > 0 &&
    (result.format === "markdown" || result.format === "text" || result.format === "csv");

  return (
    <div className="preview-panel">
      <div className="readability-strip" data-testid="readability-strip">
        <div className="readability-hero">
          <p className="readability-kicker">Model-ready check</p>
          <p className={`readability-verdict ${modelReady ? "verdict-ok" : "verdict-warn"}`}>
            {modelReady ? "Ready to paste into a text-only model" : "Review warnings before pasting"}
          </p>
        </div>
        <div className="readability-metrics">
        <div className="readability-stat">
          <span className="readability-label">Characters</span>
          <span className="readability-value">
            {result.stats.charCount.toLocaleString()}
          </span>
        </div>
        <div className="readability-stat">
          <span className="readability-label">Est. tokens</span>
          <span className="readability-value">~{tokens.toLocaleString()}</span>
        </div>
        </div>
        <ul className="readability-checklist">
          <li className={result.format === "markdown" ? "check-ok" : ""}>
            Format: {result.format}
          </li>
          <li className={hasChunks ? "check-ok" : ""}>
            {hasChunks
              ? `${result.chunks!.length} AI chunks ready`
              : "Single file output"}
          </li>
          <li className={result.warnings.length === 0 ? "check-ok" : "check-warn"}>
            {result.warnings.length === 0
              ? "No warnings"
              : `${result.warnings.length} warning(s)`}
          </li>
          <li className="check-muted">
            Processed in {result.stats.processingMs}ms
          </li>
        </ul>
      </div>

      {result.warnings.length > 0 && (
        <ul className="warning-list">
          {result.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      {hasChunks && result.chunks ? (
        <ChunkPreview chunks={result.chunks} manifest={result.manifest} />
      ) : (
        <pre className="preview-content" data-testid="preview-content">{previewContent}</pre>
      )}
    </div>
  );
}
