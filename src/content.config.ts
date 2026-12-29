import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One markdown file per documentation page in src/content/docs/<section>/.
// `section` picks the sidebar group, `order` the place inside it.
const DOC_SECTIONS = ["Get started", "Mining", "Run a node", "Concepts", "Developers"] as const;
const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.enum(DOC_SECTIONS),
    order: z.number().int(),
  }),
});

export const collections = { docs };
