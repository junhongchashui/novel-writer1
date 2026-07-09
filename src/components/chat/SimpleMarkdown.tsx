import React from 'react';

interface SimpleMarkdownProps {
  text: string;
  style?: React.CSSProperties;
}

export const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ text, style }) => {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let codeBlock: string[] = [];
  let inCodeBlock = false;
  let listItems: string[] = [];

  const flushList = (key: number) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} style={{ margin: '4px 0', paddingLeft: 20 }}>
          {listItems.map((item, i) => (
            <li key={i} style={{ fontSize: 'inherit', lineHeight: 1.6 }}>
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  const renderInline = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const codeMatch = remaining.match(/`(.+?)`/);
      const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);

      const matches = [
        { match: boldMatch, type: 'bold' as const },
        { match: codeMatch, type: 'code' as const },
        { match: linkMatch, type: 'link' as const },
      ].filter((m) => m.match);

      if (matches.length === 0) {
        parts.push(remaining);
        break;
      }

      const first = matches.sort((a, b) => (a.match!.index! - b.match!.index!))[0];
      const idx = first.match!.index!;

      if (idx > 0) {
        parts.push(remaining.slice(0, idx));
      }

      if (first.type === 'bold') {
        parts.push(<strong key={key++}>{first.match![1]}</strong>);
      } else if (first.type === 'code') {
        parts.push(
          <code
            key={key++}
            style={{
              background: 'rgba(0,0,0,0.06)',
              padding: '1px 4px',
              borderRadius: 3,
              fontFamily: 'monospace',
              fontSize: '0.9em',
            }}
          >
            {first.match![1]}
          </code>
        );
      } else if (first.type === 'link') {
        parts.push(
          <a key={key++} href={first.match![2]} target="_blank" rel="noopener noreferrer">
            {first.match![1]}
          </a>
        );
      }

      remaining = remaining.slice(idx + first.match![0].length);
    }

    return parts;
  };

  lines.forEach((line, idx) => {
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${idx}`}
            style={{
              background: 'rgba(0,0,0,0.06)',
              padding: 8,
              borderRadius: 4,
              overflow: 'auto',
              margin: '4px 0',
              fontFamily: 'monospace',
              fontSize: 12,
            }}
          >
            <code>{codeBlock.join('\n')}</code>
          </pre>
        );
        codeBlock = [];
        inCodeBlock = false;
      } else {
        flushList(idx);
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlock.push(line);
      return;
    }

    if (line.match(/^[-*]\s+/)) {
      listItems.push(line.replace(/^[-*]\s+/, ''));
      return;
    }

    flushList(idx);

    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={idx} style={{ margin: '8px 0 4px', fontSize: 14, fontWeight: 600 }}>
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={idx} style={{ margin: '8px 0 4px', fontSize: 15, fontWeight: 600 }}>
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h2 key={idx} style={{ margin: '8px 0 4px', fontSize: 16, fontWeight: 700 }}>
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={idx} style={{ height: 6 }} />);
    } else {
      elements.push(
        <p key={idx} style={{ margin: '2px 0', lineHeight: 1.6 }}>
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList(lines.length);

  if (inCodeBlock && codeBlock.length > 0) {
    elements.push(
      <pre
        key="code-final"
        style={{
          background: 'rgba(0,0,0,0.06)',
          padding: 8,
          borderRadius: 4,
          overflow: 'auto',
          margin: '4px 0',
          fontFamily: 'monospace',
          fontSize: 12,
        }}
      >
        <code>{codeBlock.join('\n')}</code>
      </pre>
    );
  }

  return <div style={style}>{elements}</div>;
};
