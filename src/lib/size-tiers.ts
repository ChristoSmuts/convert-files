import type { SizeTier } from "./types";

export const SIZE_NORMAL = 25 * 1024 * 1024;
export const SIZE_LARGE = 100 * 1024 * 1024;
export const SIZE_BLOCKED = 500 * 1024 * 1024;

export function getSizeTier(bytes: number): SizeTier {
  if (bytes >= SIZE_BLOCKED) return "blocked";
  if (bytes >= SIZE_LARGE) return "very_large";
  if (bytes >= SIZE_NORMAL) return "large";
  return "normal";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function tierMessage(tier: SizeTier): string | null {
  switch (tier) {
    case "large":
      return "Large file — conversion may take a minute. Output will be split for AI if enabled.";
    case "very_large":
      return "Very large file — keep this tab open. Processing runs one job at a time.";
    case "blocked":
      return "File exceeds 500 MB — browser memory limits make conversion unsafe.";
    default:
      return null;
  }
}

export function shouldAutoSplit(bytes: number, splitForAi: boolean): boolean {
  return splitForAi && bytes >= SIZE_NORMAL;
}

export function estimateTokens(charCount: number): number {
  return Math.ceil(charCount / 4);
}
