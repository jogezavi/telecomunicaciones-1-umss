import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  integrations: [mdx()],
  // Fórmulas: $...$ y $$...$$ se dibujan con KaTeX
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  // Plotly (gráficos de los simuladores) pesa ~1 MB; es esperado.
  vite: { build: { chunkSizeWarningLimit: 1500 } },
});
