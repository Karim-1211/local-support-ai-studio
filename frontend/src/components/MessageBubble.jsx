import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Download,
  FileSearch,
  Gauge,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Speech,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import {useEffect, useState} from "react";
import ReactMarkdown from "react-markdown";
import CitationCard from "./CitationCard";

function confidenceClass(label = "Low") {
  return label.toLowerCase();
}

function formatMessageTime(value) {
  if (!value) return "";

  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}


function fallbackSuggestions(content = "") {
  const text = content.toLowerCase();

  if (
    text.includes("wi-fi") ||
    text.includes("wifi") ||
    text.includes("internet") ||
    text.includes("dns")
  ) {
    return [
      "How can I confirm whether DNS is causing the problem?",
      "How do I reset the Windows network adapter safely?",
      "What should I test if every device has the same issue?",
    ];
  }

  if (
    text.includes("windows update") ||
    text.includes("dism") ||
    text.includes("sfc")
  ) {
    return [
      "How do I check the Windows Update error code?",
      "What should I do if DISM or SFC reports corrupted files?",
      "How can I safely reset Windows Update components?",
    ];
  }

  if (
    text.includes("pip") ||
    text.includes("python") ||
    text.includes("virtual environment") ||
    text.includes("venv")
  ) {
    return [
      "How can I verify which Python installation is active?",
      "How do I add Python and pip to PATH safely?",
      "How can I recreate the virtual environment without losing my project?",
    ];
  }

  if (
    text.includes("localhost") ||
    text.includes("port") ||
    text.includes("server")
  ) {
    return [
      "How can I identify which process is using the port?",
      "How do I safely stop the process blocking localhost?",
      "What should I check if the server starts but the browser cannot connect?",
    ];
  }

  return [
    "How can I verify that these steps solved the issue?",
    "What information should I collect if the problem continues?",
    "What is the safest next troubleshooting step?",
  ];
}

export default function MessageBubble({
  message,
  onFollowUp,
  onRegenerate,
  onExportMessage,
}) {
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [feedback, setFeedback] = useState(() => {
    const saved = JSON.parse(
      localStorage.getItem("localsupport-message-feedback") || "{}",
    );
    return saved[message.id] || null;
  });
  const [speaking, setSpeaking] = useState(false);

  const isAssistant = message.role === "assistant";

  const displayedSuggestions =
    isAssistant && !message.streaming
      ? message.followUpSuggestions?.length > 0
        ? message.followUpSuggestions
        : fallbackSuggestions(message.content)
      : [];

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

  useEffect(() => {
    return () => {
      if (speaking) {
        window.speechSynthesis?.cancel();
      }
    };
  }, [speaking]);

  async function copyMessage() {
    await navigator.clipboard.writeText(message.content || "");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function saveFeedback(value) {
    setFeedback(value);

    const key = "localsupport-message-feedback";
    const current = JSON.parse(localStorage.getItem(key) || "{}");
    current[message.id] = value;
    localStorage.setItem(key, JSON.stringify(current));
  }

  function readAloud() {
    if (!("speechSynthesis" in window)) {
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.content || "");

    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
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

          <span className="message__time">
            {formatMessageTime(message.created_at)}
          </span>

          {isAssistant && message.grounded && (
            <span
              className={`confidence-v2 confidence-v2--${confidenceClass(
                confidence.label,
              )}`}
              title={confidence.reason}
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

        {displayedSuggestions.length > 0 && (
          <section className="follow-up-section">
            <h4>Suggested next questions</h4>

            <div className="follow-up-list">
              {displayedSuggestions.map((suggestion) => (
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

        <div className="message-actions">
          <button type="button" onClick={copyMessage}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy"}
          </button>

          {isAssistant && (
            <>
              <button type="button" onClick={() => onExportMessage?.(message)}>
                <Download size={15} />
                Export
              </button>

              <button type="button" onClick={readAloud}>
                <Speech size={15} />
                {speaking ? "Stop" : "Read aloud"}
              </button>

              <button
                type="button"
                className={feedback === "helpful" ? "is-selected is-helpful" : ""}
                onClick={() => saveFeedback("helpful")}
                aria-label="Helpful"
                title="Helpful"
              >
                <ThumbsUp size={15} />
              </button>

              <button
                type="button"
                className={feedback === "not_helpful" ? "is-selected is-not-helpful" : ""}
                onClick={() => saveFeedback("not_helpful")}
                aria-label="Not helpful"
                title="Not helpful"
              >
                <ThumbsDown size={15} />
              </button>

              <button
                type="button"
                onClick={() => onRegenerate?.(message)}
                disabled={message.streaming}
              >
                <RotateCcw size={15} />
                Regenerate
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
