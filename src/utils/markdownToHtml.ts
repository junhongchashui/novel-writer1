/**
 * 将 Markdown 文本转换为 TipTap 可识别的 HTML。
 * 支持：段落、标题(H1-H3)、粗体、斜体、列表、引用、代码块。
 * 如果内容已是 HTML（包含 <p> 或 <h1> 等标签），则原样返回。
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown || !markdown.trim()) {
    return '';
  }

  if (/<(p|h[1-6]|ul|ol|blockquote|div)\b/i.test(markdown)) {
    return markdown;
  }

  const lines = markdown.split('\n');
  const html: string[] = [];
  let inCodeBlock = false;
  let codeContent: string[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const escapeHtml = (text: string): string =>
    text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const renderInline = (text: string): string => {
    const escaped = escapeHtml(text);
    return escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
  };

  const flushList = () => {
    if (listItems.length > 0 && listType) {
      const tag = listType;
      html.push(`<${tag}>`);
      for (const item of listItems) {
        html.push(`<li>${renderInline(item)}</li>`);
      }
      html.push(`</${tag}>`);
      listItems = [];
      listType = null;
    }
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        html.push(`<pre><code>${escapeHtml(codeContent.join('\n'))}</code></pre>`);
        codeContent = [];
        inCodeBlock = false;
      } else {
        flushList();
        inCodeBlock = true;
      }
      continue;
    }
    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.+)/);
    const olMatch = line.match(/^\d+\.\s+(.+)/);
    if (ulMatch) {
      if (listType === 'ol') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
      continue;
    }
    if (olMatch) {
      if (listType === 'ul') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();

    if (line.startsWith('### ')) {
      html.push(`<h3>${renderInline(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      html.push(`<h2>${renderInline(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      html.push(`<h1>${renderInline(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      html.push(`<blockquote><p>${renderInline(line.slice(2))}</p></blockquote>`);
    } else if (line.trim() === '') {
      // 空行跳过
    } else {
      html.push(`<p>${renderInline(line)}</p>`);
    }
  }

  flushList();

  if (inCodeBlock && codeContent.length > 0) {
    html.push(`<pre><code>${escapeHtml(codeContent.join('\n'))}</code></pre>`);
  }

  return html.join('\n');
}
