import type { ConversionJob, OutputFormat } from "../lib/types";
import { formatBytes, getSizeTier, tierMessage } from "../lib/size-tiers";

interface FileQueueProps {
  jobs: ConversionJob[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onFormatChange: (id: string, format: OutputFormat) => void;
  onDownload: (job: ConversionJob) => void;
}

const FORMATS: OutputFormat[] = ["markdown", "csv", "text", "json"];

export function FileQueue({
  jobs,
  selectedId,
  onSelect,
  onRemove,
  onFormatChange,
  onDownload,
}: FileQueueProps) {
  if (jobs.length === 0) {
    return (
      <p className="queue-empty">No files queued yet.</p>
    );
  }

  return (
    <ul className="file-queue" role="list">
      {jobs.map((job) => {
        const tier = getSizeTier(job.file.size);
        const tierNote = tierMessage(tier);
        const isSelected = job.id === selectedId;

        return (
          <li
            key={job.id}
            data-testid="file-item"
            className={`file-item ${isSelected ? "file-item-selected" : ""}`}
          >
            <div className="file-item-header">
              <button
                type="button"
                className="file-item-select"
                onClick={() => onSelect(job.id)}
              >
                <span className="file-name">{job.file.name}</span>
              </button>
              <button
                type="button"
                className="file-remove"
                data-testid="remove-file"
                onClick={() => onRemove(job.id)}
                aria-label={`Remove ${job.file.name}`}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 4.5l7 7M11.5 4.5l-7 7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <button
              type="button"
              className="file-item-summary"
              onClick={() => onSelect(job.id)}
            >
              <span className="file-meta">
                {formatBytes(job.file.size)}
                {job.status === "processing" && job.progress && (
                  <> · {job.progress.stage}</>
                )}
                {job.status === "done" && job.result && (
                  <> · {job.result.stats.wordCount.toLocaleString()} words</>
                )}
              </span>
              {tierNote && tier !== "normal" && (
                <span className={`file-tier file-tier-${tier}`}>{tierNote}</span>
              )}
              <span
                className={`status-pill status-${job.status}`}
                data-testid="status-pill"
              >
                {job.status}
              </span>
            </button>

            <div className="file-item-actions">
              <select
                className="select-field"
                value={job.format}
                disabled={job.status === "processing"}
                onChange={(e) =>
                  onFormatChange(job.id, e.target.value as OutputFormat)
                }
                aria-label={`Output format for ${job.file.name}`}
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              {job.status === "done" && (
                <button
                  type="button"
                  className="btn btn-small"
                  data-testid="download-button"
                  onClick={() => onDownload(job)}
                >
                  Download
                </button>
              )}
            </div>

            {job.status === "processing" && job.progress && (
              <div className="progress-bar" role="progressbar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${job.progress.total > 0 ? (job.progress.current / job.progress.total) * 100 : 0}%`,
                  }}
                />
              </div>
            )}

            {job.status === "error" && (
              <p className="file-error" data-testid="file-error">{job.error}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
