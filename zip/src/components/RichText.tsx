import React from 'react';

interface RichTextProps {
  content: string;
  onCitationClick?: (citationId: string) => void;
}

function renderInline(
  text: string,
  keyPrefix: string,
  onCitationClick?: (citationId: string) => void,
): React.ReactNode[] {
  // Tokenize inline code `...`, bold **...**, and citation markers [1]-[4]
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[1-4]\])/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="font-mono text-mono-sm bg-surface-container-low px-1.5 py-0.5 rounded-sm text-on-surface"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^\[[1-4]\]$/.test(part) && onCitationClick) {
      const id = part.slice(1, -1);
      return (
        <button
          key={key}
          type="button"
          onClick={() => onCitationClick(id)}
          className="inline-flex items-center px-1.5 py-0 mx-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[11px] hover:bg-secondary hover:text-on-secondary align-baseline"
          title={`View source citation ${part}`}
        >
          {part}
        </button>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export function RichText({ content, onCitationClick }: RichTextProps) {
  const blocks = content.split(/\n{2,}/);

  return (
    <div className="flex flex-col gap-2 font-body text-body-md text-on-surface leading-relaxed">
      {blocks.map((block, bIdx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        // Code fence block
        if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
          const lines = trimmed.split('\n');
          const codeBody = lines.slice(1, -1).join('\n');
          return (
            <pre
              key={`cb-${bIdx}`}
              className="rounded bg-surface-container-low border border-outline-variant p-3 overflow-x-auto font-mono text-mono-sm text-on-surface"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        const nodes: React.ReactNode[] = [];
        let listItems: string[] = [];

        const flushList = (suffix: number) => {
          if (listItems.length === 0) return;
          nodes.push(
            <ul
              key={`ul-${bIdx}-${suffix}`}
              className="list-disc pl-5 flex flex-col gap-1"
            >
              {listItems.map((item, iIdx) => (
                <li key={`li-${bIdx}-${suffix}-${iIdx}`}>
                  {renderInline(item, `li-${bIdx}-${suffix}-${iIdx}`, onCitationClick)}
                </li>
              ))}
            </ul>,
          );
          listItems = [];
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trim();
          if (!line) {
            flushList(lIdx);
            return;
          }
          if (line.startsWith('### ') || line.startsWith('## ')) {
            flushList(lIdx);
            const headingText = line.replace(/^#{2,3}\s+/, '');
            nodes.push(
              <h3
                key={`h-${bIdx}-${lIdx}`}
                className="font-title text-title-md text-on-surface mt-0.5"
              >
                {renderInline(headingText, `h-${bIdx}-${lIdx}`, onCitationClick)}
              </h3>,
            );
            return;
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            listItems.push(line.slice(2));
            return;
          }
          flushList(lIdx);
          nodes.push(
            <p key={`p-${bIdx}-${lIdx}`} className="text-pretty">
              {renderInline(line, `p-${bIdx}-${lIdx}`, onCitationClick)}
            </p>,
          );
        });
        flushList(lines.length);

        return (
          <React.Fragment key={`blk-${bIdx}`}>{nodes}</React.Fragment>
        );
      })}
    </div>
  );
}
