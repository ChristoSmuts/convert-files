import JSZip from "jszip";
import type { ChunkOutput, ConversionResult, OutputFormat } from "./types";
import { baseName, outputExtension } from "./detect";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function downloadText(content: string, filename: string, mime = "text/plain"): void {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export function resultFilename(result: ConversionResult): string {
  const stem = baseName(result.filename);
  return `${stem}.${outputExtension(result.format)}`;
}

export function downloadResult(result: ConversionResult): void {
  if (result.chunks && result.chunks.length > 1 && result.manifest) {
    void downloadChunkedZip(result);
    return;
  }

  const mime =
    result.format === "json"
      ? "application/json"
      : result.format === "csv"
        ? "text/csv"
        : "text/plain";

  downloadText(result.content, resultFilename(result), mime);
}

export async function downloadChunkedZip(result: ConversionResult): Promise<void> {
  const zip = new JSZip();
  const folderName = baseName(result.filename);
  const folder = zip.folder(folderName);

  if (!folder || !result.chunks || !result.manifest) {
    throw new Error("Missing chunk data for ZIP export");
  }

  folder.file("manifest.json", JSON.stringify(result.manifest, null, 2));

  for (const chunk of result.chunks) {
    folder.file(chunk.filename, chunk.content);
  }

  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  downloadBlob(blob, `${folderName}-ai-chunks.zip`);
}

export async function downloadBatchZip(results: ConversionResult[]): Promise<void> {
  const zip = new JSZip();

  for (const result of results) {
    if (result.chunks && result.chunks.length > 1 && result.manifest) {
      const folderName = baseName(result.filename);
      const folder = zip.folder(folderName);
      if (!folder) continue;
      folder.file("manifest.json", JSON.stringify(result.manifest, null, 2));
      for (const chunk of result.chunks) {
        folder.file(chunk.filename, chunk.content);
      }
    } else {
      zip.file(resultFilename(result), result.content);
    }
  }

  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  downloadBlob(blob, `converted-files-${Date.now()}.zip`);
}

export function formatToMime(format: OutputFormat): string {
  switch (format) {
    case "json":
      return "application/json";
    case "csv":
      return "text/csv";
    case "markdown":
      return "text/markdown";
    case "text":
      return "text/plain";
    default: {
      const _exhaustive: never = format;
      return _exhaustive;
    }
  }
}

export function buildChunkPreview(chunks: ChunkOutput[], maxChars = 50_000): string {
  if (chunks.length === 0) return "";
  const first = chunks[0].content;
  if (first.length <= maxChars) return first;
  return `${first.slice(0, maxChars)}\n\n… [preview truncated — download for full output]`;
}
