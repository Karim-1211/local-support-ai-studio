import {
  Activity,
  BarChart3,
  Bot,
  Database,
  FileScan,
  Gauge,
  Globe2,
  Layers3,
  SearchCheck,
  ServerCog,
  X,
} from "lucide-react";
import {useMemo} from "react";

function sourceStatus(source) {
  const status = (source.status || "").toLowerCase();

  if (status === "ready") {
    return {label: "Healthy", className: "healthy"};
  }

  if (status.includes("processing") || status.includes("index")) {
    return {label: "Processing", className: "processing"};
  }

  if (status.includes("error") || status.includes("failed")) {
    return {label: "Needs attention", className: "error"};
  }

  return {label: source.status || "Unknown", className: "unknown"};
}

export default function StudioPanel({
  open,
  onClose,
  sources,
  health,
  messages,
}) {
  const diagnostics = useMemo(() => {
    const enabledSources = sources.filter((source) => source.is_enabled);
    const totalChunks = sources.reduce(
      (sum, source) => sum + Number(source.chunk_count || 0),
      0,
    );
    const pdfSources = sources.filter(
      (source) =>
        source.source_type === "pdf" ||
        source.original_filename?.toLowerCase().endsWith(".pdf"),
    );
    const websiteSources = sources.filter(
      (source) => source.source_type === "website",
    );
    const readySources = sources.filter(
      (source) => (source.status || "").toLowerCase() === "ready",
    );

    const latestAssistant = [...messages]
      .reverse()
      .find((message) => message.role === "assistant" && message.stats);

    return {
      enabledSources,
      totalChunks,
      pdfSources,
      websiteSources,
      readySources,
      latestAssistant,
    };
  }, [messages, sources]);

  if (!open) {
    return null;
  }

  const latestStats = diagnostics.latestAssistant?.stats;
  const latestConfidence = diagnostics.latestAssistant?.confidence;

  return (
    <aside className="studio-panel" aria-label="AI Studio Developer Panel">
      <div className="studio-panel__header">
        <div>
          <span className="eyebrow">Developer mode</span>
          <h2>AI Studio Pro</h2>
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close AI Studio Pro"
        >
          <X size={18} />
        </button>
      </div>

      <div className="studio-panel__content">
        <section className="studio-card studio-card--highlight">
          <div className="studio-card__title">
            <Activity size={17} />
            System health
          </div>

          <div className="studio-health-grid">
            <div>
              <span>Ollama</span>
              <strong className={`health-value health-value--${health?.ollama || "unknown"}`}>
                {health?.ollama || "unknown"}
              </strong>
            </div>

            <div>
              <span>Database</span>
              <strong className={`health-value health-value--${health?.database || "unknown"}`}>
                {health?.database || "unknown"}
              </strong>
            </div>
          </div>
        </section>

        <section className="studio-metric-grid">
          <article className="studio-metric">
            <Database size={17} />
            <strong>{sources.length}</strong>
            <span>Total sources</span>
          </article>

          <article className="studio-metric">
            <Layers3 size={17} />
            <strong>{diagnostics.totalChunks}</strong>
            <span>Indexed chunks</span>
          </article>

          <article className="studio-metric">
            <SearchCheck size={17} />
            <strong>{diagnostics.enabledSources.length}</strong>
            <span>Active sources</span>
          </article>

          <article className="studio-metric">
            <Gauge size={17} />
            <strong>{diagnostics.readySources.length}</strong>
            <span>Ready indexes</span>
          </article>
        </section>

        <section className="studio-card">
          <div className="studio-card__title">
            <Bot size={17} />
            Model configuration
          </div>

          <div className="studio-detail-list">
            <div>
              <span>LLM</span>
              <strong>{latestStats?.model || "llama3.2:3b"}</strong>
            </div>

            <div>
              <span>Embedding model</span>
              <strong>
                {latestStats?.embedding_model || "nomic-embed-text"}
              </strong>
            </div>

            <div>
              <span>Vector dimensions</span>
              <strong>768</strong>
            </div>

            <div>
              <span>Vector store</span>
              <strong>PostgreSQL + pgvector</strong>
            </div>
          </div>
        </section>

        <section className="studio-card">
          <div className="studio-card__title">
            <BarChart3 size={17} />
            Latest retrieval diagnostics
          </div>

          {latestStats ? (
            <div className="studio-detail-list">
              <div>
                <span>Retrieved chunks</span>
                <strong>{latestStats.retrieved_chunks ?? 0}</strong>
              </div>

              <div>
                <span>Sources used</span>
                <strong>{latestStats.active_sources ?? 0}</strong>
              </div>

              <div>
                <span>Response time</span>
                <strong>{latestStats.response_time ?? 0}s</strong>
              </div>

              <div>
                <span>Memory turns</span>
                <strong>{latestStats.memory_messages_used ?? 0}</strong>
              </div>

              <div>
                <span>Confidence</span>
                <strong>
                  {latestConfidence?.label || "Unknown"}{" "}
                  {latestConfidence?.score != null
                    ? `(${Math.round(latestConfidence.score * 100)}%)`
                    : ""}
                </strong>
              </div>

              <div>
                <span>Streaming</span>
                <strong>Enabled</strong>
              </div>
            </div>
          ) : (
            <p className="studio-empty">
              Ask a supported technical question to populate live retrieval
              diagnostics.
            </p>
          )}
        </section>

        <section className="studio-card">
          <div className="studio-card__title">
            <ServerCog size={17} />
            Source health dashboard
          </div>

          <div className="studio-source-list">
            {sources.map((source) => {
              const status = sourceStatus(source);
              const isWebsite = source.source_type === "website";

              return (
                <article className="studio-source-row" key={source.id}>
                  <div className="studio-source-row__icon">
                    {isWebsite ? <Globe2 size={16} /> : <FileScan size={16} />}
                  </div>

                  <div className="studio-source-row__body">
                    <strong>{source.name}</strong>
                    <span>
                      {source.source_type?.toUpperCase()} ·{" "}
                      {source.chunk_count || 0} chunks
                    </span>
                  </div>

                  <div className="studio-source-row__status">
                    <span className={`source-health source-health--${status.className}`}>
                      {status.label}
                    </span>
                    <small>
                      {isWebsite
                        ? "Crawler indexed"
                        : source.source_type === "pdf"
                          ? "OCR / text extraction ready"
                          : "Text indexed"}
                    </small>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="studio-card">
          <div className="studio-card__title">
            <FileScan size={17} />
            Ingestion summary
          </div>

          <div className="studio-detail-list">
            <div>
              <span>PDF / OCR sources</span>
              <strong>{diagnostics.pdfSources.length}</strong>
            </div>

            <div>
              <span>Website sources</span>
              <strong>{diagnostics.websiteSources.length}</strong>
            </div>

            <div>
              <span>Index status</span>
              <strong>
                {diagnostics.readySources.length === sources.length
                  ? "All ready"
                  : `${diagnostics.readySources.length}/${sources.length} ready`}
              </strong>
            </div>

            <div>
              <span>Performance mode</span>
              <strong>Streaming + deduplicated Top-K</strong>
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
}
