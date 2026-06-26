const LARGE_TEXT_THRESHOLD = 25 * 1024 * 1024;

export async function readTextFile(
  file: File,
  onProgress?: (loaded: number, total: number) => void,
): Promise<string> {
  if (file.size < LARGE_TEXT_THRESHOLD) {
    return file.text();
  }

  const reader = file.stream().getReader();
  const decoder = new TextDecoder();
  let result = "";
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    loaded += value.byteLength;
    result += decoder.decode(value, { stream: true });
    onProgress?.(loaded, file.size);
  }

  result += decoder.decode();
  return result;
}

export async function readLines(
  file: File,
  maxLines = Infinity,
): Promise<string[]> {
  if (file.size < LARGE_TEXT_THRESHOLD) {
    const text = await file.text();
    return text.split(/\r?\n/).slice(0, maxLines);
  }

  const reader = file.stream().getReader();
  const decoder = new TextDecoder();
  const lines: string[] = [];
  let partial = "";

  while (lines.length < maxLines) {
    const { done, value } = await reader.read();
    if (done) break;

    partial += decoder.decode(value, { stream: true });
    const parts = partial.split(/\r?\n/);
    partial = parts.pop() ?? "";

    for (const line of parts) {
      lines.push(line);
      if (lines.length >= maxLines) break;
    }
  }

  if (lines.length < maxLines && partial) {
    lines.push(partial);
  }

  return lines;
}
