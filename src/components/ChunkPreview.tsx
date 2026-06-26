import { useState } from "react";
import type { ChunkManifest, ChunkOutput } from "../lib/types";

interface ChunkPreviewProps {
  chunks: ChunkOutput[];
  manifest?: ChunkManifest;
}

export function ChunkPreview({ chunks, manifest }: ChunkPreviewProps) {
  const [activeId, setActiveId] = useState(chunks[0]?.id ?? 1);
  const active = chunks.find((c) => c.id === activeId) ?? chunks[0];

  return (
    <div className="chunk-preview">
      <div className="chunk-nav">
        <p className="chunk-nav-label">
          {manifest?.totalChunks ?? chunks.length} chunks — paste{" "}
          <code>manifest.json</code> into your model first
        </p>
        <div className="chunk-tabs" role="tablist">
          {chunks.map((chunk) => (
            <button
              key={chunk.id}
              type="button"
              role="tab"
              aria-selected={chunk.id === activeId}
              className={chunk.id === activeId ? "chunk-tab active" : "chunk-tab"}
              onClick={() => setActiveId(chunk.id)}
            >
              {chunk.id}
            </button>
          ))}
        </div>
      </div>
      {active && (
        <pre className="preview-content" key={active.id}>
          {active.content}
        </pre>
      )}
    </div>
  );
}
