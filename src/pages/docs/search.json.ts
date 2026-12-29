// Search index for the docs: titles and headings only, built at build time.
import { render } from "astro:content";
import { orderedDocs, docUrl } from "../../lib/docs";

export async function GET() {
  const docs = await orderedDocs();
  const index = [];
  for (const d of docs) {
    const { headings } = await render(d);
    index.push({
      t: d.data.title,
      s: d.data.section,
      u: docUrl(d),
      h: headings.filter((h) => h.depth >= 2 && h.depth <= 3).map((h) => ({ t: h.text, a: h.slug })),
    });
  }
  return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } });
}
