import { isPdf } from "./detect";
import type {
  ConversionJob,
  ConvertWorkerRequest,
  ConvertWorkerResponse,
} from "./types";

type ProgressHandler = (jobId: string, progress: ConversionJob["progress"]) => void;

export async function convertOnMainThread(
  job: ConversionJob,
  settings: {
    ocrLanguage: string;
    forceOcr: boolean;
    splitForAi: boolean;
    chunkPreset: ConvertWorkerRequest["chunkPreset"];
  },
  onProgress: ProgressHandler,
): Promise<ConversionJob["result"]> {
  const { convertFile } = await import("./convert");

  return convertFile({
    buffer: await job.file.arrayBuffer(),
    filename: job.file.name,
    mimeType: job.file.type,
    format: job.format,
    ocrLanguage: settings.ocrLanguage,
    forceOcr: settings.forceOcr,
    splitForAi: settings.splitForAi,
    chunkPreset: settings.chunkPreset,
    fileSize: job.file.size,
    onProgress: (progress) => onProgress(job.id, progress),
  });
}

export function needsMainThreadConversion(filename: string, mimeType: string): boolean {
  return isPdf(filename, mimeType);
}

export type WorkerConvertMessage = ConvertWorkerRequest;
export type WorkerConvertResponse = ConvertWorkerResponse;
