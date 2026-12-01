import type { ReactNode } from "react";

/**
 * Turns inline markers such as [3] into a superscript link to the matching
 * reference entry. Copy stays readable as plain text in the content model.
 */
export function withCitations(text: string): ReactNode[] {
  const parts = text.split(/(\[\d{1,2}\])/g);
  return parts.map((part, index) => {
    const match = /^\[(\d{1,2})\]$/.exec(part);
    if (!match) {
      return <span key={index}>{part}</span>;
    }
    const id = Number(match[1]);
    return (
      <sup key={index} className="citation">
        <a href={`#ref-${id}`} aria-label={`Reference ${id}`}>
          {id}
        </a>
      </sup>
    );
  });
}
