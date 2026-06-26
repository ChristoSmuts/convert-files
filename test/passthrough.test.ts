import { describe, expect, test } from "bun:test";
import { convertPassthrough } from "../src/lib/converters/passthrough";

describe("passthrough", () => {
  test("pretty prints JSON", () => {
    const buffer = new TextEncoder().encode('{"a":1}').buffer;
    const { content } = convertPassthrough(buffer, "json");
    expect(content).toContain('"a": 1');
  });

  test("returns plain text for markdown", () => {
    const buffer = new TextEncoder().encode("# Title\n\nBody").buffer;
    const { content } = convertPassthrough(buffer, "markdown");
    expect(content).toContain("# Title");
  });
});
