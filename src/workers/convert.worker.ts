import "../lib/pdfjs-init";
import { convertFile } from "../lib/convert";
import { ensurePdfWorker } from "../lib/pdf-worker";
import type {
  ConvertWorkerRequest,
  ConvertWorkerResponse,
} from "../lib/types";

self.onmessage = async (event: MessageEvent<ConvertWorkerRequest>) => {
  const msg = event.data;
  if (msg.type !== "convert") return;

  try {
    await ensurePdfWorker();

    const result = await convertFile({
      buffer: msg.buffer,
      filename: msg.filename,
      mimeType: msg.mimeType,
      format: msg.format,
      ocrLanguage: msg.ocrLanguage,
      forceOcr: msg.forceOcr,
      splitForAi: msg.splitForAi,
      chunkPreset: msg.chunkPreset,
      fileSize: msg.buffer.byteLength,
      onProgress: (progress) => {
        const response: ConvertWorkerResponse = {
          type: "progress",
          jobId: msg.jobId,
          progress,
        };
        self.postMessage(response);
      },
    });

    const response: ConvertWorkerResponse = {
      type: "result",
      jobId: msg.jobId,
      result,
    };
    self.postMessage(response);
  } catch (error) {
    const response: ConvertWorkerResponse = {
      type: "error",
      jobId: msg.jobId,
      message: error instanceof Error ? error.message : "Conversion failed",
    };
    self.postMessage(response);
  }
};
