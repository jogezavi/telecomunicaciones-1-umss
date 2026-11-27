import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada capítulo es un archivo .mdx en src/content/capitulos/
const capitulos = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/capitulos' }),
  schema: z.object({
    numero: z.number(),
    titulo: z.string(),
    resumen: z.string(),
    referencias: z.string(),
  }),
});

export const collections = { capitulos };
