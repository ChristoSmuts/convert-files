import { describe, expect, test } from "bun:test";
import {
  formatBytes,
  getSizeTier,
  SIZE_LARGE,
  SIZE_NORMAL,
  tierMessage,
} from "../src/lib/size-tiers";

describe("size-tiers", () => {
  test("classifies file sizes", () => {
    expect(getSizeTier(1024)).toBe("normal");
    expect(getSizeTier(SIZE_NORMAL)).toBe("large");
    expect(getSizeTier(SIZE_NORMAL + 1)).toBe("large");
    expect(getSizeTier(SIZE_LARGE)).toBe("very_large");
    expect(getSizeTier(500 * 1024 * 1024)).toBe("blocked");
  });

  test("formatBytes human readable", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  test("tier messages", () => {
    expect(tierMessage("normal")).toBeNull();
    expect(tierMessage("large")).toContain("Large file");
    expect(tierMessage("blocked")).toContain("500 MB");
  });
});
