import { parseDocument } from "docmarrow";
import type { ConversionProgress } from "../types";
import { ensurePdfWorker } from "./document";

export async function convertSpreadsheetToCsv(
  buffer: ArrayBuffer,
  onProgress?: (progress: ConversionProgress) => void,
): Promise<{ sheets: Array<{ name: string; csv: string }>; warnings: string[] }> {
  await ensurePdfWorker();
  onProgress?.({ stage: "Parsing spreadsheet", current: 1, total: 2 });

  const doc = await parseDocument(new Uint8Array(buffer), { format: "xlsx" });
  const warnings = [...doc.meta.warnings];
  const tableBlocks = doc.blocks.filter((b) => b.type === "table");

  if (tableBlocks.length === 0) {
    warnings.push("No tables detected — using markdown table export.");
    return {
      sheets: [{ name: "Sheet1", csv: markdownTablesToCsv(doc.markdown) }],
      warnings,
    };
  }

  const sheets = tableBlocks.map((block, index) => {
    if (block.type !== "table") return { name: `Sheet${index + 1}`, csv: "" };
    const rows = block.rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    );
    return { name: `Sheet${index + 1}`, csv: rows.join("\n") };
  });

  onProgress?.({ stage: "Done", current: 2, total: 2 });
  return { sheets, warnings };
}

function markdownTablesToCsv(markdown: string): string {
  const lines = markdown.split("\n");
  const rows: string[] = [];

  for (const line of lines) {
    if (!line.trim().startsWith("|")) continue;
    if (/^\|[-\s|:]+\|$/.test(line.trim())) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => `"${c.trim().replace(/"/g, '""')}"`);
    rows.push(cells.join(","));
  }

  return rows.join("\n");
}

export async function convertCsvBuffer(
  buffer: ArrayBuffer,
  format: "csv" | "markdown" | "text",
): Promise<string> {
  const text = new TextDecoder().decode(buffer);

  if (format === "csv" || format === "text") {
    return text;
  }

  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return "";

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const header = lines[0].split(delimiter);
  const separator = `| ${header.map(() => "---").join(" | ")} |`;

  const mdRows = lines.map((line) => {
    const cells = line.split(delimiter);
    return `| ${cells.join(" | ")} |`;
  });

  return mdRows.join("\n").replace(mdRows[1] ?? "", separator);
}
