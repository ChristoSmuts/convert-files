import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

test.describe("Convert Files UI", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
    await expect(page.getByTestId("app-shell")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Convert Files" })).toBeVisible();
  });

  test("shows drop zone and empty queue", async ({ page }) => {
    await expect(page.getByTestId("dropzone")).toBeVisible();
    await expect(page.getByText("No files queued yet.")).toBeVisible();
    await expect(page.getByTestId("preview-empty")).toContainText("Upload a file");
  });

  test("uploads markdown and shows converted preview", async ({ page }) => {
    await page.getByTestId("file-input").setInputFiles(
      path.join(fixturesDir, "sample.md"),
    );

    await expect(page.getByTestId("file-item")).toHaveCount(1);
    await expect(page.getByTestId("status-pill")).toHaveText("done", {
      timeout: 30_000,
    });

    await expect(page.getByTestId("preview-content")).toContainText(
      "Playwright test content",
    );
    await expect(page.getByTestId("readability-strip")).toContainText("Characters");
    await expect(page.getByTestId("download-button")).toBeEnabled();
  });

  test("uploads CSV and keeps tabular output", async ({ page }) => {
    await page.getByTestId("file-input").setInputFiles(
      path.join(fixturesDir, "sample.csv"),
    );

    await expect(page.getByTestId("status-pill")).toHaveText("done", {
      timeout: 30_000,
    });

    const preview = page.getByTestId("preview-content");
    await expect(preview).toContainText("Alice");
    await expect(preview).toContainText("Engineer");
  });

  test("uploads PDF without worker configuration error", async ({ page }) => {
    await page.getByTestId("file-input").setInputFiles(
      path.join(fixturesDir, "sample.pdf"),
    );

    await expect(page.getByTestId("file-item")).toHaveCount(1);

    const status = page.getByTestId("status-pill");
    await expect(status).toHaveText("done", { timeout: 60_000 });

    await expect(page.getByTestId("file-error")).toHaveCount(0);
    const preview = page.getByTestId("preview-content");
    await expect(preview).not.toContainText("GlobalWorkerOptions.workerSrc");
    await expect(preview).toContainText("Hello", {
      timeout: 10_000,
    });
  });

  test("uploads multiple files in batch", async ({ page }) => {
    await page.getByTestId("file-input").setInputFiles([
      path.join(fixturesDir, "sample.md"),
      path.join(fixturesDir, "sample.csv"),
    ]);

    await expect(page.getByTestId("file-item")).toHaveCount(2);
    await expect(page.getByTestId("status-pill")).toHaveCount(2);

    for (let i = 0; i < 2; i++) {
      await expect(page.getByTestId("status-pill").nth(i)).toHaveText("done", {
        timeout: 60_000,
      });
    }

    await expect(page.getByTestId("batch-download")).toBeVisible();
  });

  test("removes a file from the list", async ({ page }) => {
    await page.getByTestId("file-input").setInputFiles(
      path.join(fixturesDir, "sample.md"),
    );
    await expect(page.getByTestId("file-item")).toHaveCount(1);
    await expect(page.getByTestId("status-pill")).toHaveText("done", {
      timeout: 30_000,
    });
    await page.getByTestId("remove-file").click();
    await expect(page.getByTestId("file-item")).toHaveCount(0);
    await expect(page.getByText("No files queued yet.")).toBeVisible();
  });
});
