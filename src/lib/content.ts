// Shared types for the generated content manifest and note HTML.

export interface TocItem {
	id: string;
	text: string;
	depth: number;
}

export interface NoteMeta {
	slug: string;
	title: string;
	sectionId: string;
	sectionTitle: string;
	group: string;
	href: string;
	readingTime: number;
	words: number;
	excerpt: string;
}

export interface NoteGroup {
	title: string;
	notes: NoteMeta[];
}

export interface Section {
	id: string;
	title: string;
	blurb: string;
	count: number;
	groups: NoteGroup[];
}

export interface Manifest {
	site: {
		title: string;
		subtitle: string;
		repo: string;
		base: string;
		homeHref: string;
		totalNotes: number;
		includedCount: number;
		sectionsCount: number;
	};
	sections: Section[];
	notes: NoteMeta[];
}

export interface NoteContent {
	html: string;
	toc: TocItem[];
}

/** Human-readable TOC label: strips TeX commands that leaked from a heading. */
export function tocLabel(text: string): string {
	return text
		.replace(/\\bmod(?![a-zA-Z])/g, ' mod ')
		.replace(/\\[a-zA-Z]+/g, ' ')
		.replace(/[{}^$]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}
