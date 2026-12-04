import { PlusIcon, TrashIcon } from "./Icons";

/**
 * LAYER 3: UI COMPONENTS (ChatSidebar)
 * ------------------------------------
 * Minimal smokewhite sidebar listing chats and New chat action.
 */
export default function ChatSidebar({
  chats,
  activeChatId,
  isApiOnline,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <span className="sidebar-title">AI Arena</span>
          <span className="brand-dot" />
        </div>

        <div className="sidebar-action">
          <button type="button" onClick={onNewChat} className="new-chat-btn">
            <PlusIcon />
            <span>New chat</span>
          </button>
        </div>

        <nav className="chat-list">
          {chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={`chat-item ${isActive ? "active" : ""}`}
              >
                <span className="chat-item-title">{chat.title}</span>

                {chats.length > 1 && (
                  <button
                    type="button"
                    title="Delete chat"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="delete-chat-btn"
                  >
                    <TrashIcon />
                  </button>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <span className={`status-dot ${isApiOnline ? "online" : "demo"}`} />
        <span className="status-label">
          {isApiOnline ? "API connected" : "Demo mode"}
        </span>
      </div>
    </aside>
  );
}
