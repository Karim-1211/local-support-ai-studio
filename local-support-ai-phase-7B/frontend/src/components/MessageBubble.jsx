import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  FileSearch,
  Gauge,
  Sparkles,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import CitationCard from "./CitationCard";

function confidenceClass(label = "Low") {
  return label.toLowerCase();
}

export default function MessageBubble({
  message,
  onFollowUp,
}) {
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  const isAssistant = message.role === "assistant";

  const confidence =
    typeof message.confidence === "object"
      ? message.confidence
      : {
          score: message.confidence || 0,
          label:
            (message.confidence || 0) >= 0.72
              ? "High"
              : (message.confidence || 0) >= 0.5
                ? "Medium"
                : "Low",
          reason: "",
        };

  async function copyMessage() {
    await navigator.clipboard.writeText(message.content || "");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <article
      className={`message ${
        isAssistant ? "message--assistant" : "message--user"
      }`}
    >
      <div className="message__avatar">
        {isAssistant ? <ShieldCheck size={18} /> : <UserRound size={18} />}
      </div>

      <div className="message__body">
        <div className="message__header">
          <strong>{isAssistant ? "LocalSupport AI" : "You"}</strong>

          {isAssistant && message.grounded && (
            <span
              className={`confidence-v2 confidence-v2--${confidenceClass(
                confidence.label,
              )}`}
            >
              <Gauge size={13} />
              {confidence.label} · {Math.round(confidence.score * 100)}%
            </span>
          )}
        </div>

        {isAssistant && message.pipeline?.length > 0 && (
          <div className="pipeline-strip">
            {message.pipeline.map((item, index) => (
              <span
                className={`pipeline-chip pipeline-chip--${item.status}`}
                key={`${item.stage}-${index}`}
              >
                {item.status === "complete" ? (
                  <Check size={12} />
                ) : (
                  <Sparkles size={12} />
                )}
                {item.label}
              </span>
            ))}
          </div>
        )}

        <div className="message__content markdown-content">
          <ReactMarkdown>{message.content || ""}</ReactMarkdown>
          {message.streaming && <span className="streaming-cursor" />}
        </div>

        {isAssistant && message.citations?.length > 0 && (
          <section className="evidence-panel">
            <button
              className="evidence-panel__toggle"
              type="button"
              onClick={() => setEvidenceOpen((value) => !value)}
              aria-expanded={evidenceOpen}
            >
              <span className="evidence-panel__title">
                <FileSearch size={16} />
                Ranked evidence
              </span>

              <span className="evidence-panel__summary">
                {message.citations.length} source
                {message.citations.length === 1 ? "" : "s"}
                {evidenceOpen ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </span>
            </button>

            {evidenceOpen && (
              <div className="evidence-panel__content">
                <div className="citation-grid">
                  {message.citations.map((citation, index) => (
                    <CitationCard
                      key={`${citation.source_id}-${index}`}
                      citation={citation}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {isAssistant && message.followUpSuggestions?.length > 0 && (
          <section className="follow-up-section">
            <h4>Suggested next questions</h4>

            <div className="follow-up-list">
              {message.followUpSuggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => onFollowUp?.(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </section>
        )}

        {isAssistant && message.stats && (
          <section className="explainability">
            <button
              className="explainability__toggle"
              type="button"
              onClick={() => setDetailsOpen((value) => !value)}
            >
              <Database size={15} />
              How this answer was generated
              {detailsOpen ? (
                <ChevronUp size={15} />
              ) : (
                <ChevronDown size={15} />
              )}
            </button>

            {detailsOpen && (
              <div className="explainability__grid">
                <div>
                  <span>Model</span>
                  <strong>{message.stats.model || "llama3.2:3b"}</strong>
                </div>

                <div>
                  <span>Embedding</span>
                  <strong>
                    {message.stats.embedding_model || "nomic-embed-text"}
                  </strong>
                </div>

                <div>
                  <span>Chunks</span>
                  <strong>{message.stats.retrieved_chunks ?? 0}</strong>
                </div>

                <div>
                  <span>Sources</span>
                  <strong>{message.stats.active_sources ?? 0}</strong>
                </div>

                <div>
                  <span>Response time</span>
                  <strong>{message.stats.response_time ?? 0}s</strong>
                </div>

                <div>
                  <span>Memory turns</span>
                  <strong>{message.stats.memory_messages_used ?? 0}</strong>
                </div>
              </div>
            )}
          </section>
        )}

        <button
          className="icon-text-button"
          type="button"
          onClick={copyMessage}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </article>
  );
}
