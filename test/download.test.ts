import { describe, expect, test } from "bun:test";
import { resultFilename } from "../src/lib/download";
import type { ConversionResult } from "../src/lib/types";

describe("download helpers", () => {
  test("resultFilename uses correct extension", () => {
    const result: ConversionResult = {
      filename: "report.pdf",
      content: "# Hello",
      format: "markdown",
      warnings: [],
      stats: { charCount: 7, wordCount: 1, processingMs: 10 },
    };
    expect(resultFilename(result)).toBe("report.md");
  });
});
