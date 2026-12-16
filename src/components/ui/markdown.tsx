import type { ReactNode } from "react";

/**
 * Minimal, SAFE Markdown renderer for editor-authored content.
 * Produces React elements only — never injects HTML — so content cannot
 * execute scripts. Supported: ## / ### headings, paragraphs, - lists,
 * 1. lists, > quotes, **bold**, *italic*, [links](https://…).
 */
const SAFE_LINK = /^(https:\/\/|mailto:|tel:|\/(?!\/))/i;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${i++}`;
    if (match[2]) out.push(<strong key={key}>{match[2]}</strong>);
    else if (match[4]) out.push(<em key={key}>{match[4]}</em>);
    else if (match[6] && match[7]) {
      const href = match[7];
      if (SAFE_LINK.test(href)) {
        const external = href.startsWith("https://");
        out.push(
          <a key={key} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {match[6]}
          </a>,
        );
      } else {
        out.push(match[6]);
      }
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const nodes: ReactNode[] = [];
  blocks.forEach((raw, b) => {
    const block = raw.trim();
    if (!block) return;
    const key = `b${b}`;
    const lines = block.split("\n");
    if (block.startsWith("### ")) {
      nodes.push(<h3 key={key}>{renderInline(block.slice(4), key)}</h3>);
    } else if (block.startsWith("## ")) {
      nodes.push(<h2 key={key}>{renderInline(block.slice(3), key)}</h2>);
    } else if (lines.every((l) => /^[-*] /.test(l))) {
      nodes.push(
        <ul key={key}>
          {lines.map((l, i) => (
            <li key={i}>{renderInline(l.slice(2), `${key}-${i}`)}</li>
          ))}
        </ul>,
      );
    } else if (lines.every((l) => /^\d+[.)] /.test(l))) {
      nodes.push(
        <ol key={key}>
          {lines.map((l, i) => (
            <li key={i}>{renderInline(l.replace(/^\d+[.)] /, ""), `${key}-${i}`)}</li>
          ))}
        </ol>,
      );
    } else if (lines.every((l) => l.startsWith(">"))) {
      nodes.push(<blockquote key={key}>{renderInline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "), key)}</blockquote>);
    } else {
      nodes.push(
        <p key={key}>
          {lines.map((l, i) => (
            <span key={i}>
              {i > 0 ? <br /> : null}
              {renderInline(l, `${key}-${i}`)}
            </span>
          ))}
        </p>,
      );
    }
  });
  return <div className={className}>{nodes}</div>;
}

/** Plain paragraphs from multi-line text (for settings copy). */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}
