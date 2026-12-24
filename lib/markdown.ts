// Markdown seguro para el blog: se interpreta a un árbol y se pinta con
// React. Nunca se inyecta HTML del autor.

export type MdInline =
  | { type: "text"; value: string }
  | { type: "strong"; children: MdInline[] }
  | { type: "em"; children: MdInline[] }
  | { type: "link"; href: string; children: MdInline[] }
  | { type: "image"; src: string; alt: string };

export type MdBlock =
  | { type: "heading"; level: 2 | 3; children: MdInline[] }
  | { type: "paragraph"; children: MdInline[] }
  | { type: "blockquote"; children: MdInline[] }
  | { type: "list"; ordered: boolean; items: MdInline[][] }
  | { type: "image"; src: string; alt: string };

const SAFE_HREF = /^(https?:\/\/|\/|#|mailto:)/i;
const SAFE_SRC = /^(https?:\/\/|\/)/i;

export function isSafeHref(href: string): boolean {
  const value = href.trim();
  if (!value || value.length > 500) return false;
  if (/[\s<>'"]/.test(value)) return false;
  if (/^(javascript|data|vbscript):/i.test(value)) return false;
  return SAFE_HREF.test(value);
}

export function isSafeImageSrc(src: string): boolean {
  const value = src.trim();
  if (!value || value.length > 500) return false;
  if (/[\s<>'"]/.test(value)) return false;
  if (/^(javascript|data|vbscript):/i.test(value)) return false;
  return SAFE_SRC.test(value);
}

function pushText(nodes: MdInline[], value: string) {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last?.type === "text") last.value += value;
  else nodes.push({ type: "text", value });
}

export function parseInline(source: string): MdInline[] {
  const nodes: MdInline[] = [];
  let i = 0;

  while (i < source.length) {
    if (source.startsWith("![", i)) {
      const closeAlt = source.indexOf("]", i + 2);
      if (closeAlt > 0 && source[closeAlt + 1] === "(") {
        const closeSrc = source.indexOf(")", closeAlt + 2);
        if (closeSrc > 0) {
          const alt = source.slice(i + 2, closeAlt);
          const src = source.slice(closeAlt + 2, closeSrc).trim();
          if (isSafeImageSrc(src)) {
            nodes.push({ type: "image", src, alt: alt.trim() || "Fotografía" });
            i = closeSrc + 1;
            continue;
          }
        }
      }
    }

    if (source[i] === "[") {
      const closeText = source.indexOf("]", i + 1);
      if (closeText > 0 && source[closeText + 1] === "(") {
        const closeHref = source.indexOf(")", closeText + 2);
        if (closeHref > 0) {
          const label = source.slice(i + 1, closeText);
          const href = source.slice(closeText + 2, closeHref).trim();
          if (isSafeHref(href)) {
            nodes.push({ type: "link", href, children: parseInline(label) });
            i = closeHref + 1;
            continue;
          }
        }
      }
    }

    if (source.startsWith("**", i) || source.startsWith("__", i)) {
      const mark = source.slice(i, i + 2);
      const end = source.indexOf(mark, i + 2);
      if (end > i + 2) {
        nodes.push({ type: "strong", children: parseInline(source.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    if ((source[i] === "*" || source[i] === "_") && source[i + 1] !== source[i]) {
      const mark = source[i]!;
      const end = source.indexOf(mark, i + 1);
      if (end > i + 1) {
        nodes.push({ type: "em", children: parseInline(source.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }

    pushText(nodes, source[i]!);
    i += 1;
  }

  return nodes;
}

function headingLevel(line: string): { level: 2 | 3; text: string } | null {
  const match = /^(#{1,3})\s+(.+)$/.exec(line);
  if (!match) return null;
  const hashes = match[1]!.length;
  return { level: hashes >= 3 ? 3 : 2, text: match[2]!.trim() };
}

function listItem(line: string): { ordered: boolean; text: string } | null {
  const unordered = /^[-*+]\s+(.+)$/.exec(line);
  if (unordered) return { ordered: false, text: unordered[1]! };
  const ordered = /^\d+[.)]\s+(.+)$/.exec(line);
  if (ordered) return { ordered: true, text: ordered[1]! };
  return null;
}

export function parseMarkdown(source: string): MdBlock[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? "";
    const line = raw.trimEnd();
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = headingLevel(line.trim());
    if (heading) {
      blocks.push({ type: "heading", level: heading.level, children: parseInline(heading.text) });
      i += 1;
      continue;
    }

    const imageOnly = /^!\[([^\]]*)]\(([^)]+)\)$/.exec(line.trim());
    if (imageOnly && isSafeImageSrc(imageOnly[2]!.trim())) {
      blocks.push({
        type: "image",
        src: imageOnly[2]!.trim(),
        alt: imageOnly[1]!.trim() || "Fotografía",
      });
      i += 1;
      continue;
    }

    if (line.trim().startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quote.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "blockquote", children: parseInline(quote.join(" ")) });
      continue;
    }

    const firstItem = listItem(line.trim());
    if (firstItem) {
      const items: MdInline[][] = [];
      const ordered = firstItem.ordered;
      while (i < lines.length) {
        const item = listItem((lines[i] ?? "").trim());
        if (!item || item.ordered !== ordered) break;
        items.push(parseInline(item.text));
        i += 1;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paragraph: string[] = [line.trim()];
    i += 1;
    while (i < lines.length) {
      const next = (lines[i] ?? "").trim();
      if (!next || headingLevel(next) || listItem(next) || next.startsWith(">") || /^!\[/.test(next)) break;
      paragraph.push(next);
      i += 1;
    }
    blocks.push({ type: "paragraph", children: parseInline(paragraph.join(" ")) });
  }

  return blocks;
}

export function markdownPlainText(source: string): string {
  return parseMarkdown(source)
    .map((block) => {
      if (block.type === "image") return block.alt;
      if (block.type === "list") return block.items.map(inlineText).join(" ");
      return inlineText(block.children);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function inlineText(nodes: MdInline[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return node.value;
      if (node.type === "image") return node.alt;
      return inlineText(node.children);
    })
    .join("");
}
