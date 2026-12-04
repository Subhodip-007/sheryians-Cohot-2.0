import { useState } from "react";
import { SendIcon } from "./Icons";

/**
 * LAYER 3: UI COMPONENTS (MessageInput)
 * -------------------------------------
 * Fixed bottom composer bar where the user types and sends a prompt.
 */
export default function MessageInput({ isLoading, onSend }) {
  const [text, setText] = useState("");

  function submitMessage() {
    if (!text.trim() || isLoading) return;
    onSend(text);
    setText("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  }

  return (
    <div className="composer-wrap">
      <div className="composer-box">
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="composer-input"
        />

        <button
          type="button"
          disabled={isLoading || !text.trim()}
          onClick={submitMessage}
          className="send-btn"
        >
          <span>{isLoading ? "..." : "Send"}</span>
          <SendIcon />
        </button>
      </div>
    </div>
  );
}
