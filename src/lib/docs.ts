// Documentation helpers: the ordered page list, grouped for the sidebar.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { getCollection, type CollectionEntry } from "astro:content";

export const DOC_SECTIONS = ["Get started", "Mining", "Run a node", "Concepts", "Developers"] as const;
export type DocEntry = CollectionEntry<"docs">;

/** Every page, in reading order: section first, then `order`. */
export async function orderedDocs(): Promise<DocEntry[]> {
  const all = await getCollection("docs");
  const rank = (e: DocEntry) => DOC_SECTIONS.indexOf(e.data.section);
  return all.sort((a, b) => rank(a) - rank(b) || a.data.order - b.data.order);
}

export function groupDocs(docs: DocEntry[]): { section: string; pages: DocEntry[] }[] {
  return DOC_SECTIONS.map((section) => ({ section, pages: docs.filter((d) => d.data.section === section) })).filter((g) => g.pages.length > 0);
}

export const docUrl = (e: DocEntry) => `/docs/${e.id}/`;

/**
 * Build-time touches on the HTML of a page: each word of inline code gets its
 * own span, so an option name does not break at its dashes, and each table
 * cell knows its column name, which phones show when a row becomes a block.
 * The roles keep the table a table for screen readers in that layout.
 */
export function docHtml(html: string): string {
  const parts = html.split(/(<pre[\s\S]*?<\/pre>)/);
  return parts.map((part, i) => {
    if (i % 2 === 1) return part;
    return part
      .replace(/(<code[^>]*>)([^<]*)(<\/code>)/g, (_, open: string, text: string, close: string) =>
        open + text.replace(/\S+/g, (w) => `<span class="w">${w}</span>`) + close)
      .replace(/<table>([\s\S]*?)<\/table>/g, (_, inner: string) => {
        const names = [...inner.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]*>/g, "").replace(/"/g, "&quot;"));
        const body = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (_row, cells: string) => {
          let n = 0;
          return `<tr role="row">${cells.replace(/<td/g, () => `<td role="cell" data-label="${names[n++] ?? ""}"`).replace(/<th(?=[ >])/g, '<th role="columnheader"')}</tr>`;
        }).replace(/<(thead|tbody)>/g, '<$1 role="rowgroup">');
        return `<table role="table"${names.length > 2 ? " data-wide" : ""}>${body}</table>`;
      });
  }).join("");
}
