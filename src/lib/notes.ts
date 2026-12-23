import type { NoteContent } from './content';

// Every note is emitted as a tiny ES module by scripts/build-content.mjs.
// Lazy imports keep a note's HTML in its own chunk: the browser fetches only
// the article it opens (and the next link is a normal client-side transition).
const loaders = import.meta.glob('./generated/notes/*.ts', {
	import: 'default'
}) as Record<string, () => Promise<NoteContent>>;

const bySlug = new Map<string, () => Promise<NoteContent>>();
for (const [path, loader] of Object.entries(loaders)) {
	const filename = path.slice(path.lastIndexOf('/') + 1);
	bySlug.set(filename.slice(0, -3), loader);
}

export async function getNote(slug: string): Promise<NoteContent | undefined> {
	return bySlug.get(slug)?.();
}
