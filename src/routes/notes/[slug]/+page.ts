import { error } from '@sveltejs/kit';
import { manifest } from '#lib/generated/manifest';
import { getNote } from '#lib/notes';

export const prerender = true;

export function entries() {
	return manifest.notes.map((note) => ({ slug: note.slug }));
}

export async function load({ params }: { params: { slug: string } }) {
	const note = manifest.notes.find((candidate) => candidate.slug === params.slug);
	const content = await getNote(params.slug);

	if (!note || !content) {
		error(404, 'Заметка не найдена');
	}

	const index = manifest.notes.indexOf(note);

	return {
		note,
		content,
		prev: manifest.notes[index - 1] ?? null,
		next: manifest.notes[index + 1] ?? null
	};
}
