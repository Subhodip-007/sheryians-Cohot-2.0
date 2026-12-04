import React from "react";

/**
 * LAYER 3: UI COMPONENTS (MarkdownText)
 * -------------------------------------
 * Converts basic markdown strings (headings, bold, lists, code, dividers)
 * into clean React elements.
 */

function renderInlineFormatting(text) {
  if (!text) return null;

  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code key={index} className="md-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="md-strong">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <strong key={index} className="md-strong">
          {part.slice(1, -1).replace(/\*\*/g, "")}
        </strong>
      );
    }

    return <React.Fragment key={index}>{part.replace(/\*\*/g, "")}</React.Fragment>;
  });
}

export default function MarkdownText({ content = "" }) {
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ type: "heading", text: headingMatch[2] });
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: "code", content: codeLines.join("\n") });
      continue;
    }

    if (/^(\d+\.\s+|[-*]\s+)/.test(trimmed)) {
      const items = [];
      while (i < lines.length) {
        const current = lines[i];
        if (!current.trim()) {
          const next = lines[i + 1];
          if (next && /^(\s*)(\d+\.\s+|[-*]\s+)/.test(next)) {
            i++;
            continue;
          }
          break;
        }
        const match = current.match(/^(\s*)(\d+\.|[-*])\s+(.+)$/);
        if (!match) break;

        items.push({
          isNested: match[1].length >= 2,
          isOrdered: /\d+\./.test(match[2]),
          marker: match[2],
          text: match[3],
        });
        i++;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paraLines = [];
    while (i < lines.length) {
      const curTrim = lines[i].trim();
      if (
        !curTrim ||
        curTrim.startsWith("```") ||
        /^(-{3,}|\*{3,})$/.test(curTrim) ||
        /^#{1,3}\s+/.test(curTrim) ||
        /^(\d+\.\s+|[-*]\s+)/.test(curTrim)
      ) {
        break;
      }
      paraLines.push(curTrim);
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return (
    <div className="md-content">
      {blocks.map((block, index) => {
        if (block.type === "hr") {
          return <hr key={index} />;
        }

        if (block.type === "heading") {
          return <h4 key={index}>{renderInlineFormatting(block.text)}</h4>;
        }

        if (block.type === "code") {
          return (
            <pre key={index}>
              <code>{block.content}</code>
            </pre>
          );
        }

        if (block.type === "list") {
          return (
            <div key={index} className="md-list">
              {block.items.map((item, j) => (
                <div
                  key={j}
                  className={`md-list-item ${item.isNested ? "nested" : ""}`}
                >
                  {item.isOrdered ? (
                    <span className="md-marker-num">{item.marker}</span>
                  ) : (
                    <span className="md-marker-dot" />
                  )}
                  <div style={{ flex: 1 }}>{renderInlineFormatting(item.text)}</div>
                </div>
              ))}
            </div>
          );
        }

        return <p key={index}>{renderInlineFormatting(block.text)}</p>;
      })}
    </div>
  );
}
