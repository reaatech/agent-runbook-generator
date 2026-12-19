export interface MarkdownHeadingMatch {
  level: number;
  title: string;
}

export interface MarkdownLinkMatch {
  label: string;
  target: string;
}

export function parseMarkdownHeading(line: string, maximumLevel = 6): MarkdownHeadingMatch | null {
  let level = 0;
  while (level < maximumLevel && line[level] === '#') level++;
  if (level === 0 || !isWhitespace(line[level])) return null;

  let offset = level;
  while (isWhitespace(line[offset])) offset++;
  const title = line.slice(offset).trim();
  return title ? { level, title } : null;
}

export function parseMarkdownMetadata(line: string, label: string): string | undefined {
  const prefix = `**${label}:**`;
  if (!line.startsWith(prefix) || !isWhitespace(line[prefix.length])) return undefined;
  return line.slice(prefix.length).trim() || undefined;
}

export function parseMarkdownLinks(markdown: string): MarkdownLinkMatch[] {
  const links: MarkdownLinkMatch[] = [];
  let cursor = 0;

  while (cursor < markdown.length) {
    const open = markdown.indexOf('[', cursor);
    if (open < 0) break;
    const middle = markdown.indexOf('](', open + 1);
    if (middle < 0) break;
    const close = markdown.indexOf(')', middle + 2);
    if (close < 0) break;

    const label = markdown.slice(open + 1, middle);
    const target = markdown.slice(middle + 2, close);
    if (label && target) links.push({ label, target });
    cursor = close + 1;
  }

  return links;
}

export function toMarkdownAnchor(title: string): string {
  let anchor = '';
  let previousWasWhitespace = false;

  for (const char of title.toLowerCase()) {
    if (isWhitespace(char)) {
      if (!previousWasWhitespace) anchor += '-';
      previousWasWhitespace = true;
      continue;
    }

    previousWasWhitespace = false;
    if ((char >= 'a' && char <= 'z') || (char >= '0' && char <= '9') || char === '-') {
      anchor += char;
    }
  }

  return anchor;
}

function isWhitespace(char: string | undefined): boolean {
  return char !== undefined && char.trim().length === 0;
}
