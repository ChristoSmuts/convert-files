import "../pdfjs-init";
import { parseDocument } from "docmarrow";
import { ensurePdfWorker } from "../pdf-worker";
import type { OutputFormat } from "../types";
import type { ConversionProgress } from "../types";

export { ensurePdfWorker };

export interface DocumentConvertOptions {
  buffer: ArrayBuffer;
  filename: string;
  format: OutputFormat;
  forceOcr?: boolean;
  onProgress?: (progress: ConversionProgress) => void;
}

export async function convertDocument(
  options: DocumentConvertOptions,
): Promise<{ content: string; warnings: string[]; pageCount?: number; hasText: boolean }> {
  const { buffer, filename, format, onProgress } = options;

  await ensurePdfWorker();
  onProgress?.({ stage: "Parsing document", current: 1, total: 3 });

  const doc = await parseDocument(new Uint8Array(buffer));

  onProgress?.({ stage: "Serializing output", current: 2, total: 3 });

  const warnings = [...doc.meta.warnings];
  let content: string;

  switch (format) {
    case "json":
      content = JSON.stringify(
        {
          meta: doc.meta,
          content: doc.json,
          chunks: doc.chunks({ maxTokens: 512, overlap: 64 }),
        },
        null,
        2,
      );
      break;
    case "text":
      content = doc.markdown
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1")
        .replace(/`(.+?)`/g, "$1");
      break;
    case "csv":
      content = tablesToCsv(doc.markdown);
      if (!content.trim()) {
        warnings.push("No tables found — exported markdown as plain text instead.");
        content = doc.markdown;
      }
      break;
    case "markdown":
    default:
      content = doc.markdown;
      break;
  }

  if (!doc.meta.hasText && filename.toLowerCase().endsWith(".pdf")) {
    warnings.push("PDF appears to have little extractable text — OCR may be required.");
  }

  onProgress?.({ stage: "Done", current: 3, total: 3 });

  return {
    content,
    warnings,
    pageCount: doc.meta.pageCount,
    hasText: doc.meta.hasText,
  };
}

function tablesToCsv(markdown: string): string {
  const lines = markdown.split("\n");
  const tables: string[][] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (line.trim().startsWith("|")) {
      if (/^\|[-\s|:]+\|$/.test(line.trim())) continue;
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim().replace(/"/g, '""'));
      current.push(cells.map((c) => `"${c}"`).join(","));
    } else if (current.length > 0) {
      tables.push(current);
      current = [];
    }
  }

  if (current.length > 0) tables.push(current);
  return tables.map((t) => t.join("\n")).join("\n\n");
}

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
