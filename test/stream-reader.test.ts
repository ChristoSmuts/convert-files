import { describe, expect, test } from "bun:test";
import { readTextFile } from "../src/lib/stream-reader";

describe("stream-reader", () => {
  test("reads small text file", async () => {
    const file = new File(["line1\nline2\n"], "test.txt", { type: "text/plain" });
    const text = await readTextFile(file);
    expect(text).toBe("line1\nline2\n");
  });
});
