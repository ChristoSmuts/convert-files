import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

// Relative path bypasses the Vite alias — single real pdfjs module instance.
import * as pdfjs from "../../node_modules/pdfjs-dist/legacy/build/pdf.mjs";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const getDocument = pdfjs.getDocument;
export const GlobalWorkerOptions = pdfjs.GlobalWorkerOptions;
export const OPS = pdfjs.OPS;
