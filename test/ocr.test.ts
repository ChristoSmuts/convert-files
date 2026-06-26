import { describe, expect, test } from "bun:test";
import { canUseTesseractLogger } from "../src/lib/converters/ocr";

describe("ocr", () => {
  test("canUseTesseractLogger requires main thread and callback", () => {
    const onProgress = () => {};

    if (typeof window !== "undefined") {
      expect(canUseTesseractLogger(onProgress)).toBe(true);
    } else {
      expect(canUseTesseractLogger(onProgress)).toBe(false);
    }

    expect(canUseTesseractLogger(undefined)).toBe(false);
  });
});
