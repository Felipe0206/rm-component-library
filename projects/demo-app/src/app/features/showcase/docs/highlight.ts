/**
 * Tiny syntax highlighter for the HTML and TypeScript snippets of the docs.
 * Tokenizes in one pass and escapes every piece, so the output is safe for `[innerHTML]`.
 */
const TOKEN =
  /(<\/?[\w-]+)|(\/?>)|("[^"]*"|'[^']*'|`[^`]*`)|(\{\{[^}]*\}\})|([[(]{1,2}[\w.-]+[\])]{1,2}|[\w.-]+)(?==)|\b(import|from|const|readonly|export|interface|type|protected|new|true|false|null)\b|(\/\/[^\n]*)/g;

const CLASSES = [
  'text-[#9fe870]', // tag
  'text-white/45', // tag end
  'text-[#ffd479]', // string
  'text-[#ff9ec7]', // interpolation
  'text-[#7cc7ff]', // attribute
  'text-[#c9a7ff]', // keyword
  'text-white/40 italic', // comment
];

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function highlight(code: string): string {
  let html = '';
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    html += escape(code.slice(last, index));
    const group = match.slice(1).findIndex((value) => value !== undefined);
    html += `<span class="${CLASSES[group]}">${escape(match[0])}</span>`;
    last = index + match[0].length;
  }
  return html + escape(code.slice(last));
}

/**
 * Formats a component tag for a snippet: attributes on one line when short,
 * one per line otherwise. `children` is indented inside the tag.
 */
export function tag(name: string, attributes: string[], children?: string): string {
  const inline = attributes.length ? ' ' + attributes.join(' ') : '';
  const open =
    inline.length + name.length < 62
      ? `<${name}${inline}`
      : `<${name}\n${attributes.map((attribute) => '  ' + attribute).join('\n')}\n`;
  const multiline = open.includes('\n');
  if (!children) {
    return `${open}${multiline ? '/>' : ' />'}`;
  }
  const body = children
    .split('\n')
    .map((line) => '  ' + line)
    .join('\n');
  return `${open}>\n${body}\n</${name}>`;
}
