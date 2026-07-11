import {
  Database,
  FileText,
  Globe2,
  LoaderCircle,
  MoreVertical,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";

function sourceIcon(type) {
  return type === "website" ? <Globe2 size={17} /> : <FileText size={17} />;
}

export default function SourcePanel({
  sources,
  onUpload,
  onAddWebsite,
  onToggle,
  onDelete,
  onReindex,
  loading,
  mobileOpen,
  onCloseMobile,
}) {
  const fileInputRef = useRef(null);
  const [websiteOpen, setWebsiteOpen] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [websiteName, setWebsiteName] = useState("");

  const totalChunks = sources.reduce(
    (sum, source) => sum + (source.chunk_count || 0),
    0,
  );

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (file) {
      await onUpload(file);
      event.target.value = "";
    }
  }

  async function submitWebsite(event) {
    event.preventDefault();

    if (!websiteUrl.trim()) {
      return;
    }

    await onAddWebsite(websiteUrl.trim(), websiteName.trim());
    setWebsiteUrl("");
    setWebsiteName("");
    setWebsiteOpen(false);
  }

  return (
    <aside
      className={`source-panel ${
        mobileOpen ? "source-panel--mobile-open" : ""
      }`}
      aria-label="Knowledge source management"
    >
      <div className="source-panel__mobile-header">
        <strong>Knowledge Sources</strong>
        <button
          className="icon-button"
          type="button"
          onClick={onCloseMobile}
          aria-label="Close knowledge sources"
        >
          <X size={18} />
        </button>
      </div>

      <div className="panel-heading">
        <div>
          <span className="eyebrow">Knowledge base</span>
          <h2>
            <Database size={19} />
            Sources
          </h2>
        </div>

        <span className="count-badge">{sources.length}</span>
      </div>

      <div className="source-stats">
        <div>
          <strong>{sources.length}</strong>
          <span>Sources</span>
        </div>
        <div>
          <strong>{totalChunks}</strong>
          <span>Chunks</span>
        </div>
      </div>

      <input
        ref={fileInputRef}
        className="visually-hidden"
        type="file"
        accept=".pdf,.txt,.md,.png,.jpg,.jpeg"
        onChange={handleFileChange}
      />

      <button
        className="secondary-button"
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
      >
        {loading ? (
          <LoaderCircle className="spin" size={17} />
        ) : (
          <Upload size={17} />
        )}
        Upload source
      </button>

      <button
        className="text-button"
        type="button"
        onClick={() => setWebsiteOpen((value) => !value)}
      >
        <Globe2 size={16} />
        Add website
      </button>

      {websiteOpen && (
        <form className="website-form" onSubmit={submitWebsite}>
          <input
            type="url"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            placeholder="https://example.com/docs"
            required
          />
          <input
            value={websiteName}
            onChange={(event) => setWebsiteName(event.target.value)}
            placeholder="Optional source name"
          />
          <button className="small-primary-button" type="submit">
            Index website
          </button>
        </form>
      )}

      <div className="source-list">
        {sources.length === 0 ? (
          <div className="empty-state empty-state--compact">
            Upload a PDF, text file, image, or website to start.
          </div>
        ) : (
          sources.map((source) => (
            <article
              className={`source-item ${
                !source.is_enabled ? "source-item--disabled" : ""
              }`}
              key={source.id}
            >
              <div className="source-item__top">
                <span className="source-item__icon">
                  {sourceIcon(source.source_type)}
                </span>

                <div className="source-item__name">
                  <strong title={source.name}>{source.name}</strong>
                  <span>
                    {source.source_type.toUpperCase()} · {source.chunk_count} chunks
                  </span>
                </div>
              </div>

              <div className="source-item__status-row">
                <span
                  className={`source-status source-status--${source.status}`}
                >
                  {source.status}
                </span>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={source.is_enabled}
                    onChange={(event) =>
                      onToggle(source.id, event.target.checked)
                    }
                  />
                  <span />
                </label>
              </div>

              <div className="source-item__actions">
                <button
                  className="icon-text-button"
                  type="button"
                  onClick={() => onReindex(source.id)}
                >
                  <RefreshCw size={14} />
                  Re-index
                </button>

                <button
                  className="icon-text-button icon-text-button--danger"
                  type="button"
                  onClick={() => onDelete(source.id)}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}
