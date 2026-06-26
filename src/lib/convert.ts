import "./pdfjs-init";
import { chunkText, shouldChunkOutput } from "./chunker";
import { detectCategory, getExtension, isImage, isPdf } from "./detect";
import { convertDocument, countWords } from "./converters/document";
import { convertPassthrough } from "./converters/passthrough";
import { downscaleIfNeeded, ocrImageBuffer, ocrPdfBuffer } from "./converters/ocr";
import {
  convertCsvBuffer,
  convertSpreadsheetToCsv,
} from "./converters/spreadsheet";
import { shouldAutoSplit, SIZE_NORMAL } from "./size-tiers";
import {
  CHUNK_PRESET_CHARS,
  type ChunkSizePreset,
  type ConversionProgress,
  type ConversionResult,
  type OutputFormat,
} from "./types";

export interface ConvertFileOptions {
  buffer: ArrayBuffer;
  filename: string;
  mimeType: string;
  format: OutputFormat;
  ocrLanguage: string;
  forceOcr: boolean;
  splitForAi: boolean;
  chunkPreset: ChunkSizePreset;
  fileSize: number;
  onProgress?: (progress: ConversionProgress) => void;
}

export async function convertFile(
  options: ConvertFileOptions,
): Promise<ConversionResult> {
  const start = performance.now();
  const {
    buffer,
    filename,
    mimeType,
    format,
    ocrLanguage,
    forceOcr,
    splitForAi,
    chunkPreset,
    fileSize,
    onProgress,
  } = options;

  const category = detectCategory(filename, mimeType);
  let content = "";
  const warnings: string[] = [];
  let pageCount: number | undefined;

  if (category === "unsupported") {
    throw new Error(`Unsupported file type: .${getExtension(filename) || "unknown"}`);
  }

  if (isImage(filename, mimeType) || (forceOcr && isPdf(filename, mimeType))) {
    onProgress?.({ stage: "Preparing image", current: 0, total: 1 });

    let ocrBuffer = buffer;
    if (isImage(filename, mimeType) && fileSize > SIZE_NORMAL) {
      ocrBuffer = await downscaleIfNeeded(buffer, mimeType);
      warnings.push("Large image downscaled before OCR to reduce memory use.");
    }

    const ocrResult = isPdf(filename, mimeType)
      ? await ocrPdfBuffer(ocrBuffer, ocrLanguage, onProgress)
      : await ocrImageBuffer(ocrBuffer, mimeType, ocrLanguage, onProgress);

    content =
      format === "text"
        ? ocrResult.text
        : `# OCR: ${filename}\n\n${ocrResult.text}`;
    warnings.push(...ocrResult.warnings);
  } else if (category === "spreadsheet") {
    const { sheets, warnings: sheetWarnings } = await convertSpreadsheetToCsv(
      buffer,
      onProgress,
    );
    warnings.push(...sheetWarnings);

    if (format === "csv" && sheets.length === 1) {
      content = sheets[0].csv;
    } else if (format === "csv" && sheets.length > 1) {
      content = sheets.map((s) => `# ${s.name}\n${s.csv}`).join("\n\n");
    } else {
      const doc = await convertDocument({
        buffer,
        filename,
        format: format === "csv" ? "markdown" : format,
        onProgress,
      });
      content = doc.content;
      pageCount = doc.pageCount;
      warnings.push(...doc.warnings);
    }
  } else if (category === "data") {
    content = await convertCsvBuffer(
      buffer,
      format === "json" ? "markdown" : format,
    );
  } else if (category === "text") {
    const result = convertPassthrough(buffer, format);
    content = result.content;
    warnings.push(...result.warnings);
  } else {
    const doc = await convertDocument({
      buffer,
      filename,
      format,
      forceOcr,
      onProgress,
    });
    content = doc.content;
    pageCount = doc.pageCount;
    warnings.push(...doc.warnings);

    const needsOcr =
      forceOcr || (isPdf(filename, mimeType) && !doc.hasText);

    if (needsOcr && isPdf(filename, mimeType)) {
      warnings.push("Running OCR fallback for scanned or low-text PDF.");
      const ocrResult = await ocrPdfBuffer(buffer, ocrLanguage, onProgress);
      content =
        format === "text"
          ? ocrResult.text
          : `# OCR: ${filename}\n\n${ocrResult.text}`;
      warnings.push(...ocrResult.warnings);
    }
  }

  const processingMs = Math.round(performance.now() - start);
  const charCount = content.length;
  const maxChars = CHUNK_PRESET_CHARS[chunkPreset];
  const autoSplit = shouldAutoSplit(fileSize, splitForAi);
  const needsChunks = shouldChunkOutput(charCount, maxChars, autoSplit);

  let chunks;
  let manifest;

  if (needsChunks && format !== "json") {
    const split = chunkText(filename, content, {
      maxChars,
      overlapChars: 200,
      splitOn: "headings",
    });
    chunks = split.chunks;
    manifest = split.manifest;
    warnings.push(
      `Output split into ${split.chunks.length} AI-ready chunks (max ~${maxChars.toLocaleString()} chars each).`,
    );
  }

  return {
    filename,
    content,
    format,
    warnings,
    stats: {
      charCount,
      wordCount: countWords(content),
      processingMs,
      pageCount,
    },
    chunks,
    manifest,
  };
}
