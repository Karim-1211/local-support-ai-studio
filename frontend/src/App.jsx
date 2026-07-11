import {
  AlertTriangle,
  Bot,
  Download,
  Menu,
  PanelRightOpen,
  SlidersHorizontal,
  Moon,
  Sun,
  Send,
  Square,
} from "lucide-react";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import ConversationSidebar from "./components/ConversationSidebar";
import ExportMenu from "./components/ExportMenu";
import MessageBubble from "./components/MessageBubble";
import PromptTemplates from "./components/PromptTemplates";
import SourcePanel from "./components/SourcePanel";
import StatusPill from "./components/StatusPill";
import StudioPanel from "./components/StudioPanel";
import {promptTemplates} from "./data/templates";
import {
  addWebsiteSource,
  createFolder,
  deleteConversation,
  deleteFolder,
  deleteSource,
  getConversation,
  getConversations,
  getFolders,
  getHealth,
  getSources,
  reindexSource,
  renameFolder,
  streamChat,
  toggleConversationPin,
  toggleSource,
  updateConversation,
  uploadSource,
} from "./services/api";

function emptyAssistantMessage() {
  return {
    id: `stream-${Date.now()}`,
    role: "assistant",
    content: "",
    blocked: false,
    grounded: false,
    confidence: {score: 0, label: "Low", reason: ""},
    citations: [],
    pipeline: [],
    followUpSuggestions: [],
    stats: null,
    streaming: true,
    created_at: new Date().toISOString(),
  };
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [sources, setSources] = useState([]);
  const [folders, setFolders] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [conversationSearch, setConversationSearch] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [sourceLoading, setSourceLoading] = useState(false);
  const [error, setError] = useState("");
  const [leftMobileOpen, setLeftMobileOpen] = useState(false);
  const [rightMobileOpen, setRightMobileOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("localsupport-theme") || "dark",
  );
  const messagesEndRef = useRef(null);
  const chatAreaRef = useRef(null);
  const composerRef = useRef(null);
  const abortControllerRef = useRef(null);

  const resizeComposer = useCallback((element = composerRef.current) => {
    if (!element) {
      return;
    }

    element.style.height = "0px";
    const nextHeight = Math.min(
      Math.max(element.scrollHeight, 48),
      156,
    );
    element.style.height = `${nextHeight}px`;
    element.style.overflowY =
      element.scrollHeight > 156 ? "auto" : "hidden";
  }, []);

  const activeConversation = useMemo(
    () => conversations.find((item) => item.id === activeConversationId),
    [activeConversationId, conversations],
  );

  const exportTitle =
    activeConversation?.title || "LocalSupport AI Conversation";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("localsupport-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (input === "" && composerRef.current) {
      composerRef.current.style.height = "48px";
      composerRef.current.style.overflowY = "hidden";
    }
  }, [input]);

  const refreshHealth = useCallback(async () => {
    try {
      setHealth(await getHealth());
    } catch {
      setHealth({
        status: "degraded",
        database: "unavailable",
        ollama: "unavailable",
      });
    }
  }, []);

  const refreshSources = useCallback(
    async () => setSources(await getSources()),
    [],
  );
  const refreshConversations = useCallback(
    async () => setConversations(await getConversations()),
    [],
  );
  const refreshFolders = useCallback(
    async () => setFolders(await getFolders()),
    [],
  );

  useEffect(() => {
    async function bootstrap() {
      try {
        await Promise.all([
          refreshHealth(),
          refreshSources(),
          refreshConversations(),
          refreshFolders(),
        ]);
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    void bootstrap();
    const timer = window.setInterval(refreshHealth, 20000);

    return () => window.clearInterval(timer);
  }, [refreshConversations, refreshFolders, refreshHealth, refreshSources]);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        startNewChat();
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "/") {
        event.preventDefault();
        composerRef.current?.focus();
      }

      if (event.key === "Escape") {
        setExportOpen(false);
        setStudioOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const viewport = chatAreaRef.current;

      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [messages, chatLoading]);

  async function openConversation(conversationId) {
    try {
      setError("");
      const conversation = await getConversation(conversationId);
      setActiveConversationId(conversation.id);
      setMessages(
        conversation.messages.map((message) => ({
          ...message,
          grounded:
            message.role === "assistant" &&
            (message.citations?.length || 0) > 0,
          confidence:
            message.role === "assistant" && message.citations?.length
              ? {
                  score:
                    message.citations.reduce(
                      (sum, item) => sum + item.similarity,
                      0,
                    ) / message.citations.length,
                  label: "Medium",
                  reason: "Calculated from saved citation relevance.",
                }
              : {score: 0, label: "Low", reason: ""},
          pipeline: [],
          followUpSuggestions: [],
          stats: null,
          streaming: false,
        })),
      );
      setLeftMobileOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function startNewChat() {
    abortControllerRef.current?.abort();
    setActiveConversationId(null);
    setMessages([]);
    setInput("");
    setError("");
    setChatLoading(false);
    setLeftMobileOpen(false);
    window.setTimeout(() => {
      if (composerRef.current) {
        composerRef.current.style.height = "48px";
        composerRef.current.style.overflowY = "hidden";
        composerRef.current.focus();
      }
    }, 50);
  }

  async function submitMessage(event, forcedText = null) {
    event?.preventDefault();
    const text = (forcedText ?? input).trim();

    if (!text || chatLoading) {
      return;
    }

    const temporaryUser = {
      id: `temporary-user-${Date.now()}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    const assistantDraft = emptyAssistantMessage();

    setMessages((current) => [...current, temporaryUser, assistantDraft]);
    setInput("");
    window.requestAnimationFrame(() => {
      if (composerRef.current) {
        composerRef.current.style.height = "48px";
        composerRef.current.style.overflowY = "hidden";
      }
    });
    setChatLoading(true);
    setError("");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamChat(
        text,
        activeConversationId,
        (eventPayload) => {
          const {type, data} = eventPayload;

          if (type === "session") {
            setActiveConversationId(data.conversation_id);
            setMessages((current) =>
              current.map((message) =>
                message.id === temporaryUser.id
                  ? {...message, id: data.user_message_id}
                  : message,
              ),
            );
          }

          if (type === "pipeline") {
            setMessages((current) =>
              current.map((message) => {
                if (message.id !== assistantDraft.id) {
                  return message;
                }

                const existing = message.pipeline || [];
                const withoutSameStage = existing.filter(
                  (item) =>
                    !(
                      item.stage === data.stage &&
                      item.status === data.status
                    ),
                );

                return {
                  ...message,
                  pipeline: [...withoutSameStage, data],
                };
              }),
            );
          }

          if (type === "evidence") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantDraft.id
                  ? {
                      ...message,
                      grounded: true,
                      citations: data.citations || [],
                      confidence: data.confidence,
                    }
                  : message,
              ),
            );
          }

          if (type === "token") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantDraft.id
                  ? {
                      ...message,
                      content: `${message.content}${data.content}`,
                    }
                  : message,
              ),
            );
          }

          if (type === "blocked") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantDraft.id
                  ? {
                      ...message,
                      id: data.assistant_message_id,
                      content: data.answer,
                      blocked: true,
                      grounded: false,
                      streaming: false,
                    }
                  : message,
              ),
            );
          }

          if (type === "complete") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantDraft.id
                  ? {
                      ...message,
                      id: data.assistant_message_id || message.id,
                      streaming: false,
                      blocked: data.blocked,
                      grounded: data.grounded,
                      confidence: data.confidence,
                      citations: data.citations || message.citations,
                      followUpSuggestions:
                        data.follow_up_suggestions || [],
                      stats: data.stats || null,
                    }
                  : message,
              ),
            );
          }

          if (type === "error") {
            throw new Error(data.message);
          }
        },
        controller.signal,
      );

      await refreshConversations();
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError.message);
      }

      setMessages((current) =>
        current.filter(
          (message) =>
            message.id !== temporaryUser.id &&
            message.id !== assistantDraft.id,
        ),
      );
      setInput(text);
    } finally {
      setChatLoading(false);
      abortControllerRef.current = null;
    }
  }

  function regenerateResponse(message) {
    const messageIndex = messages.findIndex((item) => item.id === message.id);

    if (messageIndex <= 0) {
      return;
    }

    const previousUserMessage = [...messages]
      .slice(0, messageIndex)
      .reverse()
      .find((item) => item.role === "user");

    if (!previousUserMessage) {
      return;
    }

    setMessages((current) =>
      current.filter((item) => item.id !== message.id),
    );
    void submitMessage(null, previousUserMessage.content);
  }

  function exportSingleMessage(message) {
    setExportOpen(true);
    setMessages((current) => current);
    window.__localsupportSingleExport = message;
  }

  async function handleRenameConversation(conversation) {
    const title = window.prompt("Rename conversation", conversation.title);
    if (!title?.trim()) return;

    try {
      await updateConversation(conversation.id, {title: title.trim()});
      await refreshConversations();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleMoveConversation(conversationId, folderId) {
    try {
      await updateConversation(conversationId, {folder_id: folderId});
      await Promise.all([refreshConversations(), refreshFolders()]);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleCreateFolder() {
    const name = window.prompt("New folder name");
    if (!name?.trim()) return;

    try {
      await createFolder(name.trim());
      await refreshFolders();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleRenameFolder(folder) {
    const name = window.prompt("Rename folder", folder.name);
    if (!name?.trim()) return;

    try {
      await renameFolder(folder.id, name.trim());
      await refreshFolders();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteFolder(folderId) {
    if (!window.confirm("Delete this folder? Chats will be moved to Unfiled.")) {
      return;
    }

    try {
      await deleteFolder(folderId);
      await Promise.all([refreshFolders(), refreshConversations()]);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteConversation(conversationId) {
    if (!window.confirm("Delete this conversation and all messages?")) {
      return;
    }

    try {
      await deleteConversation(conversationId);

      if (conversationId === activeConversationId) {
        startNewChat();
      }

      await Promise.all([refreshConversations(), refreshFolders()]);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleTogglePin(conversationId) {
    try {
      await toggleConversationPin(conversationId);
      await refreshConversations();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleUpload(file) {
    try {
      setSourceLoading(true);
      setError("");
      await uploadSource(file);
      await refreshSources();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSourceLoading(false);
    }
  }

  async function handleAddWebsite(url, name) {
    try {
      setSourceLoading(true);
      setError("");
      await addWebsiteSource(url, name);
      await refreshSources();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSourceLoading(false);
    }
  }

  async function handleToggleSource(sourceId, enabled) {
    try {
      await toggleSource(sourceId, enabled);
      await refreshSources();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteSource(sourceId) {
    if (!window.confirm("Delete this source and all indexed chunks?")) return;

    try {
      await deleteSource(sourceId);
      await refreshSources();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleReindexSource(sourceId) {
    try {
      setSourceLoading(true);
      await reindexSource(sourceId);
      await refreshSources();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSourceLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <ConversationSidebar
        conversations={conversations}
        folders={folders}
        activeConversationId={activeConversationId}
        searchQuery={conversationSearch}
        onSearchChange={setConversationSearch}
        onNewChat={startNewChat}
        onSelect={openConversation}
        onDelete={handleDeleteConversation}
        onTogglePin={handleTogglePin}
        onRenameConversation={handleRenameConversation}
        onMoveConversation={handleMoveConversation}
        onCreateFolder={handleCreateFolder}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
        theme={theme}
        onToggleTheme={() =>
          setTheme((current) => (current === "dark" ? "light" : "dark"))
        }
        mobileOpen={leftMobileOpen}
        onCloseMobile={() => setLeftMobileOpen(false)}
      />

      <section className="workspace">
        <header className="topbar">
          <button
            className="mobile-panel-button"
            type="button"
            aria-label="Open conversations"
            onClick={() => setLeftMobileOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="topbar__title">
            <span className="eyebrow">Local RAG technical support</span>
            <h1>
              {activeConversation?.title || "Technical Support Assistant"}
            </h1>
          </div>

          <div className="topbar__actions">
            {messages.length > 0 && (
              <button
                className="topbar-export-button"
                type="button"
                onClick={() => setExportOpen(true)}
              >
                <Download size={15} />
                Export
              </button>
            )}

            <button
              className="topbar-theme-button"
              type="button"
              onClick={() =>
                setTheme((current) =>
                  current === "dark" ? "light" : "dark"
                )
              }
              aria-label={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
              title={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>

            <button
              className={`studio-toggle-button ${
                studioOpen ? "studio-toggle-button--active" : ""
              }`}
              type="button"
              onClick={() => setStudioOpen((value) => !value)}
              title="Open AI Studio Pro developer panel"
            >
              <SlidersHorizontal size={15} />
              Studio
            </button>

            <StatusPill
              label="Ollama"
              status={health?.ollama || "unavailable"}
            />
            <StatusPill
              label="Database"
              status={health?.database || "unavailable"}
            />

            <button
              className="mobile-panel-button mobile-panel-button--source"
              type="button"
              aria-label="Open knowledge sources"
              onClick={() => setRightMobileOpen(true)}
            >
              <PanelRightOpen size={20} />
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <AlertTriangle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        <div className="chat-area" ref={chatAreaRef}>
          {messages.length === 0 ? (
            <>
              <div className="welcome-panel">
                <div className="welcome-panel__icon">
                  <Bot size={30} />
                </div>
                <span className="eyebrow">Grounded local assistance</span>
                <h2>How can I help with your technical issue?</h2>
                <p>
                  Ask about Windows, networking, Python, installations,
                  errors, or another issue covered by your indexed sources.
                </p>
              </div>

              <PromptTemplates
                templates={promptTemplates}
                onSelect={setInput}
              />
            </>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onFollowUp={(suggestion) =>
                    submitMessage(null, suggestion)
                  }
                  onRegenerate={regenerateResponse}
                  onExportMessage={exportSingleMessage}
                />
              ))}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <form className="composer" onSubmit={submitMessage}>
          <textarea
            ref={composerRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              resizeComposer(event.currentTarget);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void submitMessage();
              }
            }}
            className="composer__textarea"
            placeholder="Describe your technical issue..."
            rows="1"
            disabled={chatLoading}
          />

          <button
            className="composer__send"
            type="submit"
            disabled={!input.trim() || chatLoading}
          >
            {chatLoading ? <Square size={17} /> : <Send size={17} />}
          </button>
        </form>

        <div className="composer-note">
          Responses stream live and remain grounded in enabled sources.
        </div>
      </section>

      <SourcePanel
        sources={sources}
        onUpload={handleUpload}
        onAddWebsite={handleAddWebsite}
        onToggle={handleToggleSource}
        onDelete={handleDeleteSource}
        onReindex={handleReindexSource}
        loading={sourceLoading}
        mobileOpen={rightMobileOpen}
        onCloseMobile={() => setRightMobileOpen(false)}
      />

      <StudioPanel
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        sources={sources}
        health={health}
        messages={messages}
      />

      {exportOpen && (
        <ExportMenu
          title={exportTitle}
          messages={
            window.__localsupportSingleExport
              ? [window.__localsupportSingleExport]
              : messages
          }
          onClose={() => {
            setExportOpen(false);
            window.__localsupportSingleExport = null;
          }}
        />
      )}

      {(leftMobileOpen || rightMobileOpen) && (
        <button
          className="mobile-overlay"
          onClick={() => {
            setLeftMobileOpen(false);
            setRightMobileOpen(false);
          }}
        />
      )}
    </main>
  );
}
