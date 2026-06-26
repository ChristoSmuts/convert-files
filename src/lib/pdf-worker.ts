/**
 * Ensures PDF.js worker is configured. Side effect runs in pdfjs-init on first import.
 */
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function ensurePdfWorker(): Promise<void> {
  // workerSrc is set synchronously when pdfjs-init loads (via Vite alias).
}

export { getDocument };
