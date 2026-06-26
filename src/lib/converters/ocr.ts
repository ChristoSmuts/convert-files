import { ensurePdfWorker, getDocument } from "../pdf-worker";
import type { ConversionProgress } from "../types";

export interface OcrResult {
  text: string;
  confidence: number;
  warnings: string[];
}

/** Tesseract logger callbacks only work from the main thread. */
export function canUseTesseractLogger(
  onProgress?: (progress: ConversionProgress) => void,
): onProgress is (progress: ConversionProgress) => void {
  return typeof window !== "undefined" && typeof onProgress === "function";
}

function reportOcrProgress(
  onProgress: ((progress: ConversionProgress) => void) | undefined,
  message: { status: string; progress?: number },
): void {
  if (message.status === "recognizing text" && typeof message.progress === "number") {
    onProgress?.({
      stage: "OCR",
      current: Math.round(message.progress * 100),
      total: 100,
    });
  }
}

export async function ocrImageBuffer(
  buffer: ArrayBuffer,
  mimeType: string,
  language: string,
  onProgress?: (progress: ConversionProgress) => void,
): Promise<OcrResult> {
  const { createWorker } = await import("tesseract.js");
  const blob = new Blob([buffer], { type: mimeType || "image/png" });
  const useLogger = canUseTesseractLogger(onProgress);

  const worker = await createWorker(
    language,
    undefined,
    useLogger
      ? {
          logger: (message) => reportOcrProgress(onProgress, message),
        }
      : undefined,
  );

  try {
    if (!useLogger && onProgress) {
      onProgress({ stage: "OCR", current: 0, total: 100 });
    }

    const result = await worker.recognize(blob);

    if (!useLogger && onProgress) {
      onProgress({ stage: "OCR", current: 100, total: 100 });
    }

    const confidence = result.data.confidence;
    const warnings: string[] = [];
    if (confidence < 70) {
      warnings.push(`Low OCR confidence (${confidence.toFixed(0)}%) — review output carefully.`);
    }

    return {
      text: result.data.text,
      confidence,
      warnings,
    };
  } finally {
    await worker.terminate();
  }
}

export async function ocrPdfBuffer(
  buffer: ArrayBuffer,
  language: string,
  onProgress?: (progress: ConversionProgress) => void,
): Promise<OcrResult> {
  await ensurePdfWorker();

  const pdf = await getDocument({ data: buffer }).promise;
  const pageCount = pdf.numPages;
  const parts: string[] = [];
  const warnings: string[] = [];
  let totalConfidence = 0;

  for (let page = 1; page <= pageCount; page++) {
    onProgress?.({
      stage: `OCR page ${page}/${pageCount}`,
      current: page,
      total: pageCount,
    });

    const pdfPage = await pdf.getPage(page);
    const viewport = pdfPage.getViewport({ scale: 2 });
    const canvas = new OffscreenCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      warnings.push(`Could not render page ${page}`);
      continue;
    }

    await pdfPage.render({
      canvasContext: ctx as unknown as CanvasRenderingContext2D,
      viewport,
      canvas,
    }).promise;
    const blob = await canvas.convertToBlob({ type: "image/png" });
    const pageResult = await ocrImageBuffer(
      await blob.arrayBuffer(),
      "image/png",
      language,
      undefined,
    );

    parts.push(`## Page ${page}\n\n${pageResult.text.trim()}`);
    totalConfidence += pageResult.confidence;
    warnings.push(...pageResult.warnings);
  }

  const avgConfidence = pageCount > 0 ? totalConfidence / pageCount : 0;

  return {
    text: parts.join("\n\n"),
    confidence: avgConfidence,
    warnings,
  };
}

export async function downscaleIfNeeded(
  buffer: ArrayBuffer,
  mimeType: string,
  maxDimension = 4096,
): Promise<ArrayBuffer> {
  const blob = new Blob([buffer], { type: mimeType });
  const bitmap = await createImageBitmap(blob);
  const { width, height } = bitmap;

  if (width <= maxDimension && height <= maxDimension) {
    bitmap.close();
    return buffer;
  }

  const scale = maxDimension / Math.max(width, height);
  const canvas = new OffscreenCanvas(
    Math.round(width * scale),
    Math.round(height * scale),
  );
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    bitmap.close();
    return buffer;
  }

  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const scaled = await canvas.convertToBlob({ type: mimeType });
  return scaled.arrayBuffer();
}
