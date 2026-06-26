import { describe, expect, test } from "bun:test";
import { chunkText, shouldChunkOutput } from "../src/lib/chunker";

describe("chunker", () => {
  const sample = `# Introduction

This is the intro paragraph with enough text to matter.

## Section One

Content for section one goes here with more detail.

## Section Two

Final section content.`;

  test("splits markdown by headings", () => {
    const { chunks, manifest } = chunkText("doc.md", sample, {
      maxChars: 80,
      overlapChars: 20,
      splitOn: "headings",
    });

    expect(chunks.length).toBeGreaterThan(1);
    expect(manifest.totalChunks).toBe(chunks.length);
    expect(manifest.chunks[0].filename).toMatch(/part-001\.md$/);
  });

  test("preserves overlap on hard splits", () => {
    const long = "word ".repeat(500);
    const { chunks } = chunkText("long.txt", long, {
      maxChars: 200,
      overlapChars: 50,
      splitOn: "tokens",
    });
    expect(chunks.length).toBeGreaterThan(2);
  });

  test("shouldChunkOutput respects limits", () => {
    expect(shouldChunkOutput(1000, 500, false)).toBe(true);
    expect(shouldChunkOutput(100, 500, false)).toBe(false);
    expect(shouldChunkOutput(100, 500, true)).toBe(true);
  });
});
