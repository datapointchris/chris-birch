// @ts-check

import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { render } from 'pele';

// A mermaid fence becomes an inline SVG at build time, so a post ships no diagram script.
const mermaidFencesAsSvg = {
	name: 'mermaid-fences-as-svg',
	/**
	 * @param {{ lang?: string | null, value: string }} node
	 * @param {{ data: Record<string, unknown> }} ctx
	 */
	code(node, ctx) {
		if (node.lang !== 'mermaid') return;
		const n = Number(ctx.data.mermaidDiagrams ?? 0) + 1;
		ctx.data.mermaidDiagrams = n;
		const { svg } = render(node.value, { idPrefix: `diagram-${n}` });
		return { raw: `<figure class="diagram">${svg}</figure>`, mdxExpressions: false };
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://chris-birch.com',
	integrations: [mdx(), sitemap()],
	markdown: {
		processor: satteri({ mdastPlugins: [mermaidFencesAsSvg] }),
		shikiConfig: {
			theme: 'github-dark',
		},
	},
});
