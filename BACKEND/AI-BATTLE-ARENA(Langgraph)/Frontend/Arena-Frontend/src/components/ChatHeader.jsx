/**
 * LAYER 3: UI COMPONENTS (ChatHeader)
 * -----------------------------------
 * Minimal smokewhite header showing the current chat title.
 */
export default function ChatHeader({ title, onNewChat }) {
  return (
    <header className="top-header">
      <span className="header-title">{title || "AI Chat Arena"}</span>

      <div className="header-right">
        <button type="button" onClick={onNewChat} className="mobile-new-btn">
          + New
        </button>
        <span className="pipeline-label">Mistral · Cohere · Judge</span>
      </div>
    </header>
  );
}
