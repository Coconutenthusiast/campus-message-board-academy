import type { ReactNode } from 'react';

export function RichText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(<strong key={`b-${key}`}>{token.slice(2, -2)}</strong>);
    } else {
      nodes.push(<code key={`c-${key}`}>{token.slice(1, -1)}</code>);
    }
    lastIndex = match.index + token.length;
    key += 1;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));

  return <>{nodes}</>;
}
