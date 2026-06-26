import { describe, expect, test } from "bun:test";
import {
  baseName,
  detectCategory,
  getExtension,
  outputExtension,
  suggestFormat,
} from "../src/lib/detect";

describe("detect", () => {
  test("detects PDF as document", () => {
    expect(detectCategory("report.pdf")).toBe("document");
    expect(detectCategory("file.bin", "application/pdf")).toBe("document");
  });

  test("detects spreadsheets", () => {
    expect(detectCategory("data.xlsx")).toBe("spreadsheet");
    expect(suggestFormat("spreadsheet")).toBe("csv");
  });

  test("detects images", () => {
    expect(detectCategory("scan.png")).toBe("image");
    expect(detectCategory("photo.jpg", "image/jpeg")).toBe("image");
  });

  test("output extensions", () => {
    expect(outputExtension("markdown")).toBe("md");
    expect(outputExtension("json")).toBe("json");
  });

  test("baseName strips extension", () => {
    expect(baseName("folder/report.pdf")).toBe("report");
    expect(getExtension("report.PDF")).toBe("pdf");
  });

  test("unsupported unknown extension", () => {
    expect(detectCategory("file.xyz")).toBe("unsupported");
  });
});
