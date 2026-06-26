const FORMAT_CHIPS = ["PDF", "Word", "Excel", "Images", "CSV", "HTML"];

interface DropZoneProps {
  onFiles: (files: FileList | File[]) => void;
}

export function DropZone({ onFiles }: DropZoneProps) {
  return (
    <div
      className="dropzone"
      data-testid="dropzone"
      onDragOver={(e) => {
        e.preventDefault();
        e.currentTarget.classList.add("dropzone-active");
      }}
      onDragLeave={(e) => {
        e.currentTarget.classList.remove("dropzone-active");
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.currentTarget.classList.remove("dropzone-active");
        if (e.dataTransfer.files.length > 0) {
          onFiles(e.dataTransfer.files);
        }
      }}
    >
      <input
        type="file"
        id="file-input"
        data-testid="file-input"
        className="sr-only"
        multiple
        accept=".pdf,.docx,.xlsx,.xls,.pptx,.png,.jpg,.jpeg,.webp,.csv,.tsv,.html,.htm,.txt,.md,.rst,.json"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <label htmlFor="file-input" className="dropzone-label">
        <span className="dropzone-graphic" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect
              x="8"
              y="6"
              width="18"
              height="24"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M12 14h10M12 18h10M12 22h6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M22 20h8l4 4v8a2 2 0 0 1-2 2H22"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M28 20v-4h4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="dropzone-title">Drop files here or choose from disk</span>
        <span className="dropzone-hint">
          Converts locally in your browser — nothing is uploaded
        </span>
        <span className="format-chips" aria-hidden="true">
          {FORMAT_CHIPS.map((chip) => (
            <span key={chip} className="format-chip">
              {chip}
            </span>
          ))}
        </span>
      </label>
    </div>
  );
}
