import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";
import MarkdownText from "./MarkdownText";

/**
 * LAYER 3: UI COMPONENTS (SolutionCard)
 * -------------------------------------
 * Displays one AI model's response, its score, an optional "Recommended"
 * badge, and a copy button.
 */
export default function SolutionCard({
  label,
  modelName,
  content,
  score,
  isRecommended,
  isTie,
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in some browser contexts
    }
  }

  return (
    <div className={`solution-card ${isRecommended ? "recommended" : ""}`}>
      <div className="card-accent-bar" />

      <div className="card-header">
        <div className="card-title-group">
          <span className="card-title">{label}</span>
          <span className="card-model">({modelName})</span>
        </div>

        <div className="card-actions">
          <span className={`score-pill ${isRecommended ? "recommended" : ""}`}>
            {isRecommended
              ? `${score}/10 · ${isTie ? "Tie" : "Recommended"}`
              : `${score}/10`}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy solution"
            className="copy-btn"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
        </div>
      </div>

      <div className="card-body">
        <MarkdownText content={content} />
      </div>
    </div>
  );
}
