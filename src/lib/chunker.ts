import type { ChunkManifest, ChunkOutput, SplitStrategy } from "./types";
import { baseName } from "./detect";

export interface ChunkOptions {
  maxChars: number;
  overlapChars: number;
  splitOn: SplitStrategy;
}

const HEADING_RE = /^(#{1,6}\s+.+)$/m;

export function chunkText(
  sourceFile: string,
  content: string,
  options: ChunkOptions,
): { chunks: ChunkOutput[]; manifest: ChunkManifest } {
  const sections = splitIntoSections(content, options.splitOn);
  const rawChunks = packSections(sections, options.maxChars, options.overlapChars);
  const stem = baseName(sourceFile);

  const chunks: ChunkOutput[] = rawChunks.map((chunk, index) => {
    const id = index + 1;
    const filename = `${stem}.part-${String(id).padStart(3, "0")}.md`;
    return {
      id,
      filename,
      content: chunk.text,
      charCount: chunk.text.length,
      heading: chunk.heading,
    };
  });

  const manifest: ChunkManifest = {
    sourceFile,
    totalChunks: chunks.length,
    totalChars: content.length,
    chunks: chunks.map((c) => ({
      id: c.id,
      filename: c.filename,
      charCount: c.charCount,
      heading: c.heading,
    })),
  };

  return { chunks, manifest };
}

interface Section {
  heading?: string;
  text: string;
}

function splitIntoSections(content: string, splitOn: SplitStrategy): Section[] {
  if (splitOn === "paragraphs") {
    return content
      .split(/\n{2,}/)
      .filter(Boolean)
      .map((text) => ({ text }));
  }

  if (splitOn === "tokens") {
    return [{ text: content }];
  }

  const lines = content.split("\n");
  const sections: Section[] = [];
  let current: Section = { text: "" };

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,2})\s+(.+)$/);
    if (headingMatch && current.text.trim()) {
      sections.push(current);
      current = { heading: headingMatch[2], text: `${line}\n` };
    } else {
      current.text += `${line}\n`;
      if (headingMatch && !current.heading) {
        current.heading = headingMatch[2];
      }
    }
  }

  if (current.text.trim()) sections.push(current);
  return sections.length > 0 ? sections : [{ text: content }];
}

interface PackedChunk {
  text: string;
  heading?: string;
}

function packSections(
  sections: Section[],
  maxChars: number,
  overlapChars: number,
): PackedChunk[] {
  const chunks: PackedChunk[] = [];
  let buffer = "";
  let heading: string | undefined;

  const flush = () => {
    if (!buffer.trim()) return;
    chunks.push({ text: buffer.trimEnd(), heading });
    const tail = buffer.slice(-overlapChars);
    buffer = overlapChars > 0 ? tail : "";
    heading = undefined;
  };

  for (const section of sections) {
    const piece = section.text.trimEnd();
    if (!piece) continue;

    if (buffer.length + piece.length + 2 > maxChars && buffer.length > 0) {
      flush();
    }

    if (piece.length > maxChars) {
      if (buffer.length > 0) flush();
      hardSplit(piece, maxChars, overlapChars, section.heading).forEach((c) =>
        chunks.push(c),
      );
      continue;
    }

    if (!heading && section.heading) heading = section.heading;
    buffer = buffer ? `${buffer}\n\n${piece}` : piece;
  }

  flush();
  return chunks.length > 0 ? chunks : [{ text: "" }];
}

function hardSplit(
  text: string,
  maxChars: number,
  overlapChars: number,
  heading?: string,
): PackedChunk[] {
  const parts: PackedChunk[] = [];
  let start = 0;
  let first = true;

  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    parts.push({
      text: text.slice(start, end),
      heading: first ? heading : undefined,
    });
    first = false;
    if (end >= text.length) break;
    start = Math.max(end - overlapChars, start + 1);
  }

  return parts;
}

export function shouldChunkOutput(
  charCount: number,
  maxChars: number,
  forceSplit: boolean,
): boolean {
  return forceSplit || charCount > maxChars;
}

export function extractFirstHeading(content: string): string | undefined {
  const match = content.match(HEADING_RE);
  return match?.[1]?.replace(/^#{1,6}\s+/, "");
}
