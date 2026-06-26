import type { OutputFormat } from "../types";

export function convertPassthrough(
  buffer: ArrayBuffer,
  format: OutputFormat,
): { content: string; warnings: string[] } {
  const text = new TextDecoder().decode(buffer);
  const warnings: string[] = [];

  if (format === "json") {
    try {
      const parsed = JSON.parse(text);
      return { content: JSON.stringify(parsed, null, 2), warnings };
    } catch {
      warnings.push("Invalid JSON — returned as plain text.");
      return { content: text, warnings };
    }
  }

  if (format === "text") {
    return {
      content: text.replace(/^#{1,6}\s+/gm, "").trim(),
      warnings,
    };
  }

  return { content: text, warnings };
}
