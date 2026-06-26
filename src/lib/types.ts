export type OutputFormat = "markdown" | "csv" | "text" | "json";

export type FileCategory =
  | "document"
  | "spreadsheet"
  | "image"
  | "text"
  | "data"
  | "unsupported";

export type JobStatus =
  | "queued"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

export type SizeTier = "normal" | "large" | "very_large" | "blocked";

export type ChunkSizePreset = "small" | "medium" | "large";

export type SplitStrategy = "headings" | "paragraphs" | "tokens";

export interface AppSettings {
  defaultFormat: OutputFormat;
  ocrLanguage: string;
  forceOcr: boolean;
  splitForAi: boolean;
  chunkPreset: ChunkSizePreset;
  theme: "light" | "dark" | "system";
}

export interface ConversionProgress {
  stage: string;
  current: number;
  total: number;
}

export interface ConversionStats {
  charCount: number;
  wordCount: number;
  processingMs: number;
  pageCount?: number;
}

export interface ChunkManifestEntry {
  id: number;
  filename: string;
  charCount: number;
  heading?: string;
}

export interface ChunkManifest {
  sourceFile: string;
  totalChunks: number;
  totalChars: number;
  chunks: ChunkManifestEntry[];
}

export interface ChunkOutput {
  id: number;
  filename: string;
  content: string;
  charCount: number;
  heading?: string;
}

export interface ConversionResult {
  filename: string;
  content: string;
  format: OutputFormat;
  warnings: string[];
  stats: ConversionStats;
  chunks?: ChunkOutput[];
  manifest?: ChunkManifest;
}

export interface ConversionJob {
  id: string;
  file: File;
  format: OutputFormat;
  status: JobStatus;
  progress?: ConversionProgress;
  result?: ConversionResult;
  error?: string;
}

export interface ConvertWorkerRequest {
  type: "convert";
  jobId: string;
  buffer: ArrayBuffer;
  filename: string;
  mimeType: string;
  format: OutputFormat;
  ocrLanguage: string;
  forceOcr: boolean;
  splitForAi: boolean;
  chunkPreset: ChunkSizePreset;
}

export interface ConvertWorkerProgress {
  type: "progress";
  jobId: string;
  progress: ConversionProgress;
}

export interface ConvertWorkerResult {
  type: "result";
  jobId: string;
  result: ConversionResult;
}

export interface ConvertWorkerError {
  type: "error";
  jobId: string;
  message: string;
}

export type ConvertWorkerResponse =
  | ConvertWorkerProgress
  | ConvertWorkerResult
  | ConvertWorkerError;

export const CHUNK_PRESET_CHARS: Record<ChunkSizePreset, number> = {
  small: 8_000,
  medium: 16_000,
  large: 32_000,
};

export const DEFAULT_SETTINGS: AppSettings = {
  defaultFormat: "markdown",
  ocrLanguage: "eng",
  forceOcr: false,
  splitForAi: true,
  chunkPreset: "large",
  theme: "system",
};
