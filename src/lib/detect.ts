import type { FileCategory, OutputFormat } from "./types";

const EXTENSION_MAP: Record<string, FileCategory> = {
  pdf: "document",
  docx: "document",
  pptx: "document",
  xlsx: "spreadsheet",
  xls: "spreadsheet",
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  csv: "data",
  tsv: "data",
  html: "document",
  htm: "document",
  txt: "text",
  md: "text",
  rst: "text",
  json: "text",
};

export function getExtension(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? (parts.pop() ?? "") : "";
}

export function detectCategory(filename: string, mimeType = ""): FileCategory {
  const ext = getExtension(filename);
  if (ext in EXTENSION_MAP) {
    return EXTENSION_MAP[ext];
  }

  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) {
    return "spreadsheet";
  }
  if (mimeType.includes("pdf") || mimeType.includes("word") || mimeType.includes("presentation")) {
    return "document";
  }
  if (mimeType.startsWith("text/")) return "text";

  return "unsupported";
}

export function suggestFormat(category: FileCategory): OutputFormat {
  switch (category) {
    case "spreadsheet":
    case "data":
      return "csv";
    case "text":
      return "markdown";
    case "image":
    case "document":
      return "markdown";
    default:
      return "markdown";
  }
}

export function isPdf(filename: string, mimeType = ""): boolean {
  return getExtension(filename) === "pdf" || mimeType === "application/pdf";
}

export function isImage(filename: string, mimeType = ""): boolean {
  const category = detectCategory(filename, mimeType);
  return category === "image" || mimeType.startsWith("image/");
}

export function outputExtension(format: OutputFormat): string {
  switch (format) {
    case "markdown":
      return "md";
    case "csv":
      return "csv";
    case "text":
      return "txt";
    case "json":
      return "json";
    default: {
      const _exhaustive: never = format;
      return _exhaustive;
    }
  }
}

export function baseName(filename: string): string {
  const name = filename.replace(/\\/g, "/").split("/").pop() ?? filename;
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}
