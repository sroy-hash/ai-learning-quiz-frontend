import React from 'react';

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return <strong key={i} className="font-semibold text-on-surface">{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="font-mono text-mono-sm bg-surface-container-low border border-outline-variant/60 px-1.5 py-0.5 rounded text-primary"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return <em key={i} className="italic">{tok.slice(1, -1)}</em>;
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function RichText({ content }: { content: string }) {
  const blocks: React.ReactNode[] = [];
  const codeParts = content.split(/(```[\s\S]*?```)/g);

  codeParts.forEach((part, blockIdx) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
      blocks.push(
        <pre
          key={`code-${blockIdx}`}
          className="my-2 overflow-x-auto rounded-md bg-graphite text-pure-white p-3 font-mono text-mono-sm leading-relaxed"
        >
          <code>{inner.trimEnd()}</code>
        </pre>
      );
      return;
    }

    const lines = part.split('\n');
    let listItems: string[] = [];

    const flushList = (keySuffix: string) => {
      if (listItems.length === 0) return;
      blocks.push(
        <ul key={`ul-${blockIdx}-${keySuffix}`} className="list-disc pl-5 space-y-1 my-1.5">
          {listItems.map((li, i) => (
            <li key={i} className="font-body text-body-md text-on-surface">
              {renderInline(li)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      if (/^[-*]\s+/.test(trimmed)) {
        listItems.push(trimmed.replace(/^[-*]\s+/, ''));
        return;
      }
      if (/^\d+\.\s+/.test(trimmed)) {
        listItems.push(trimmed.replace(/^\d+\.\s+/, ''));
        return;
      }
      flushList(String(lineIdx));
      if (!trimmed) return;
      blocks.push(
        <p key={`p-${blockIdx}-${lineIdx}`} className="font-body text-body-md text-on-surface leading-relaxed">
          {renderInline(trimmed)}
        </p>
      );
    });

    flushList('end');
  });

  return <div className="flex flex-col gap-1.5">{blocks}</div>;
}
