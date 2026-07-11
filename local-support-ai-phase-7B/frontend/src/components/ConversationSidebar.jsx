import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  Moon,
  MoreHorizontal,
  Pencil,
  Pin,
  Search,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

function formatTime(value) {
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString();
}

export default function ConversationSidebar({
  conversations,
  folders,
  activeConversationId,
  searchQuery,
  onSearchChange,
  onNewChat,
  onSelect,
  onDelete,
  onTogglePin,
  onRenameConversation,
  onMoveConversation,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}) {
  const [expandedFolders, setExpandedFolders] = useState({});
  const [menuConversationId, setMenuConversationId] = useState(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const result = query
      ? conversations.filter((item) => item.title.toLowerCase().includes(query))
      : conversations;

    return [...result].sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      return new Date(b.updated_at) - new Date(a.updated_at);
    });
  }, [conversations, searchQuery]);

  const unfiled = filtered.filter((item) => !item.folder_id);

  useEffect(() => {
    function closeOutside(event) {
      if (!menuConversationId) return;
      if (
        !menuRef.current?.contains(event.target) &&
        !triggerRef.current?.contains(event.target)
      ) {
        setMenuConversationId(null);
      }
    }
    function closeEscape(event) {
      if (event.key === "Escape") setMenuConversationId(null);
    }
    function closeMenu() {
      setMenuConversationId(null);
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    window.addEventListener("resize", closeMenu);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
      window.removeEventListener("resize", closeMenu);
    };
  }, [menuConversationId]);

  function runAction(action) {
    setMenuConversationId(null);
    action();
  }

  function toggleFolder(folderId) {
    setExpandedFolders((current) => ({
      ...current,
      [folderId]: current[folderId] === false,
    }));
  }

  function renderConversation(conversation) {
    const open = menuConversationId === conversation.id;
    return (
      <div
        className={`conversation-item ${
          conversation.id === activeConversationId ? "conversation-item--active" : ""
        } ${open ? "conversation-item--menu-open" : ""}`}
        key={conversation.id}
      >
        <button
          className="conversation-item__main"
          type="button"
          onClick={() => {
            setMenuConversationId(null);
            onSelect(conversation.id);
          }}
        >
          <span>{conversation.title}</span>
          <small>{formatTime(conversation.updated_at)}</small>
        </button>

        <div className="conversation-item__actions">
          {conversation.is_pinned && <Pin size={12} className="pinned-icon" />}
          <button
            ref={open ? triggerRef : null}
            className="icon-button conversation-menu-trigger"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setMenuConversationId(open ? null : conversation.id);
            }}
            aria-expanded={open}
            aria-label="Conversation actions"
          >
            <MoreHorizontal size={16} />
          </button>
        </div>

        {open && (
          <div
            ref={menuRef}
            className="context-menu context-menu--conversation"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" onClick={() => runAction(() => onRenameConversation(conversation))}>
              <Pencil size={14} /> Rename
            </button>
            <button type="button" onClick={() => runAction(() => onTogglePin(conversation.id))}>
              <Pin size={14} /> {conversation.is_pinned ? "Unpin" : "Pin"}
            </button>
            <div className="context-menu__label">Move to</div>
            <button type="button" onClick={() => runAction(() => onMoveConversation(conversation.id, null))}>
              No folder
            </button>
            {folders.map((folder) => (
              <button
                type="button"
                key={folder.id}
                onClick={() => runAction(() => onMoveConversation(conversation.id, folder.id))}
              >
                <Folder size={14} /> {folder.name}
              </button>
            ))}
            <button
              className="context-menu__danger"
              type="button"
              onClick={() => runAction(() => onDelete(conversation.id))}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar--mobile-open" : ""}`}>
      <div className="sidebar__mobile-header">
        <strong>Conversations</strong>
        <button className="icon-button" onClick={onCloseMobile}><X size={18} /></button>
      </div>

      <div className="brand">
        <div className="brand__mark">LS</div>
        <div><strong>LocalSupport</strong><span>AI Studio</span></div>
      </div>

      <button className="primary-button" type="button" onClick={onNewChat}>
        <span className="primary-button__plus">＋</span>
        New chat
        <span className="shortcut-badge">Ctrl + K</span>
      </button>

      <label className="search-box">
        <Search size={16} />
        <input
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search conversations"
        />
        {searchQuery && (
          <button className="search-clear" type="button" onClick={() => onSearchChange("")}>
            <X size={13} />
          </button>
        )}
      </label>

      {searchQuery && (
        <div className="search-result-count">
          {filtered.length} conversation{filtered.length === 1 ? "" : "s"} found
        </div>
      )}

      <div className="sidebar__section-title">
        <span>Folders</span>
        <button className="icon-button" type="button" onClick={onCreateFolder}>
          <FolderPlus size={15} />
        </button>
      </div>

      <div className="folder-list">
        {folders.map((folder) => {
          const expanded = expandedFolders[folder.id] !== false;
          const items = filtered.filter((item) => item.folder_id === folder.id);
          return (
            <section className="folder-group" key={folder.id}>
              <div className="folder-row">
                <button type="button" onClick={() => toggleFolder(folder.id)}>
                  {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <Folder size={15} /><span>{folder.name}</span><small>{items.length}</small>
                </button>
                <button className="icon-button" type="button" onClick={() => onRenameFolder(folder)}>
                  <Pencil size={13} />
                </button>
                <button className="icon-button icon-button--danger" type="button" onClick={() => onDeleteFolder(folder.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
              {expanded && <div className="folder-conversations">{items.map(renderConversation)}</div>}
            </section>
          );
        })}
      </div>

      <div className="sidebar__section-title"><span>Unfiled chats</span><span>{unfiled.length}</span></div>
      <div className="conversation-list" onScroll={() => setMenuConversationId(null)}>
        {unfiled.length ? unfiled.map(renderConversation) : (
          <div className="conversation-empty">{searchQuery ? "No matching conversations." : "No unfiled chats."}</div>
        )}
      </div>

      <div className="sidebar__footer">
        <button className="theme-button" type="button" onClick={onToggleTheme}>
          {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
          {theme === "dark" ? "Dark mode" : "Light mode"}
          <span className="theme-switch"><span /></span>
        </button>
        <div className="account-card">
          <div className="account-card__avatar">IS</div>
          <div><strong>Islam</strong><span>Local Account</span></div>
          <ChevronRight size={16} />
        </div>
      </div>
    </aside>
  );
}
