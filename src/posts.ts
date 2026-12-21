import type { CollectionEntry } from 'astro:content';

/* The path a post is served at. src/pages/blog/[...slug].astro serves
 * each post, and its getStaticPaths sets slug to the post's id, so every
 * link to a post is built here rather than typed at the link. */
export function postPath(post: CollectionEntry<'blog'>): string {
	return `/blog/${post.id}/`;
}
