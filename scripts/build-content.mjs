// Build-time content pipeline: Markdown (library notes) -> prerendered HTML + manifest.
// Runs before dev/build. Fails loudly if a formula, link or slug is broken.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import GithubSlugger from 'github-slugger';
import { visit } from 'unist-util-visit';
import { toString as hastToString } from 'hast-util-to-string';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUT_DIR = path.join(ROOT, 'src', 'lib', 'generated');
const BASE = (process.env.BASE_PATH ?? '/def-info').replace(/\/+$/, '');
const SECTION_BLURB = {
	'01': 'Базовые понятия: что такое шифр, ключ и криптоанализ; чем отличаются симметричные и асимметричные схемы.',
	'02': 'Модульная арифметика, алгоритм Евклида и быстрое возведение в степень — инструменты, на которых держится криптография.',
	'03': 'Как Алиса и Боб получают общий секрет по открытому каналу и почему без аутентификации их подстерегает атака посредника.',
	'04': 'RSA: генерация ключей, зашифрование и расшифрование — и почему эта схема работает.'
};

const SITE = {
	title: 'Защита информации',
	subtitle: 'учебный конспект',
	repo: 'https://github.com/Lumen1024/def-info'
};

const withBase = (p) => ( BASE ? BASE + p : p );
const homeHref = BASE ? BASE + '/' : '/';

// Nice, stable, ASCII-only URLs. Notes without an override get automatic transliteration.
const SLUG_OVERRIDES = {
	'Система Диффи — Хеллмана': 'sistema-diffi-hellmana',
	'Выбор параметров Диффи — Хеллмана': 'vybor-parametrov-diffi-hellmana',
	'Атака посредника на Диффи — Хеллмана': 'ataka-posrednika-na-diffi-hellmana'
};

const TRANSLIT = {
	а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
	к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
	х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
};

function slugify(title) {
	const mapped = title
		.toLowerCase()
		.split('')
		.map((ch) => (ch in TRANSLIT ? TRANSLIT[ch] : ch))
		.join('');
	return mapped.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ---------------------------------------------------------------------------
// Index parsing: section titles, topic groups and note order come from 00_Индекс.md
// ---------------------------------------------------------------------------
function parseIndex(markdown) {
	const sections = new Map();
	let section = null;
	let group = null;
	for (const line of markdown.split(/\r?\n/)) {
		let m = line.match(/^##\s+(\d+)\.\s+(.+?)\s*(?:\((\d+)\))?\s*$/);
		if (m) {
			section = { id: m[1], title: m[2].trim(), total: m[3] ? Number(m[3]) : 0, groups: [], seen: new Set() };
			sections.set(section.id, section);
			group = null;
			continue;
		}
		if (!section) continue;
		m = line.match(/^###\s+(.+?)\s*$/);
		if (m) {
			group = { title: m[1].trim(), notes: [] };
			section.groups.push(group);
			continue;
		}
		m = line.match(/^-\s+\[\[([^\]]+)\]\]\s*$/);
		if (m) {
			const name = m[1].split('|')[0].split('#')[0].trim();
			if (!group) {
				group = { title: null, notes: [] };
				section.groups.push(group);
			}
			group.notes.push(name);
			section.seen.add(name);
		}
	}
	return sections;
}

// ---------------------------------------------------------------------------
// Markdown -> HTML plugins
// ---------------------------------------------------------------------------
function makeWikiNode(raw, resolveNote, slugger) {
	const [targetPart, ...aliasParts] = raw.split('|');
	const alias = aliasParts.join('|').trim();
	const targetRaw = targetPart.trim();
	const hashIndex = targetRaw.indexOf('#');
	const name = (hashIndex >= 0 ? targetRaw.slice(0, hashIndex) : targetRaw).trim();
	const anchorRaw = hashIndex >= 0 ? targetRaw.slice(hashIndex + 1).trim() : '';
	const label = alias || targetRaw;
	const target = resolveNote(name);

	if (!target) {
		return {
			type: 'wikiLink',
			children: [{ type: 'text', value: label }],
			data: {
				hName: 'span',
				hProperties: {
					className: ['wikilink', 'wikilink-missing'],
					title: 'Этой заметки пока нет в демо-версии — она появится в следующих обновлениях'
				}
			}
		};
	}

	const anchor = anchorRaw ? '#' + slugger.slug(anchorRaw) : '';
	return {
		type: 'wikiLink',
		children: [{ type: 'text', value: label }],
		data: {
			hName: 'a',
			hProperties: { className: ['wikilink'], href: target.href + anchor }
		}
	};
}

function remarkWikilinks(resolveNote) {
	return (tree) => {
		const slugger = new GithubSlugger();
		visit(tree, 'text', (node, index, parent) => {
			if (!parent || index === null || index === undefined) return;
			const value = node.value;
			if (!value.includes('[[')) return;
			const re = /\[\[([^\[\]\n]+?)\]\]/g;
			const parts = [];
			let last = 0;
			let m;
			while ((m = re.exec(value))) {
				if (m.index > last) parts.push({ type: 'text', value: value.slice(last, m.index) });
				parts.push(makeWikiNode(m[1], resolveNote, slugger));
				last = m.index + m[0].length;
			}
			if (last === 0) return;
			if (last < value.length) parts.push({ type: 'text', value: value.slice(last) });
			parent.children.splice(index, 1, ...parts);
			return [/* SKIP */ 'skip', index + parts.length];
		});
	};
}

// The note title is rendered by the page itself, so the Markdown H1 is dropped.
function remarkStripFirstH1() {
	return (tree) => {
		const first = tree.children[0];
		if (first && first.type === 'heading' && first.depth === 1) {
			tree.children.shift();
		}
	};
}

function rehypeStructure(toc) {
	return (tree) => {
		const slugger = new GithubSlugger();
		const out = [];
		let afterRelated = false;
		for (const node of tree.children) {
			if (node.type === 'element' && /^h[1-6]$/.test(node.tagName)) {
				const text = hastToString(node).trim();
				const id = slugger.slug(text);
				node.properties = { ...node.properties, id };
				const isRelated = node.tagName === 'h2' && text.toLowerCase() === 'связи';
				if (isRelated) node.properties.className = ['related-heading'];
				if ((node.tagName === 'h2' || node.tagName === 'h3') && !isRelated) {
					toc.push({ id, text, depth: Number(node.tagName[1]) });
				}
				afterRelated = isRelated;
				out.push(node);
				continue;
			}
			if (afterRelated && node.type === 'element' && node.tagName === 'ul') {
				const cls = Array.isArray(node.properties.className) ? node.properties.className : [];
				node.properties.className = [...cls, 'related-list'];
				afterRelated = false;
			}
			if (node.type === 'element' && node.tagName === 'table') {
				out.push({
					type: 'element',
					tagName: 'div',
					properties: { className: ['table-wrap'] },
					children: [node]
				});
				continue;
			}
			out.push(node);
		}
		tree.children = out;

		// External links open in a new tab.
		visit(tree, 'element', (node) => {
			if (node.tagName === 'a' && typeof node.properties.href === 'string' && /^https?:\/\//.test(node.properties.href)) {
				node.properties.target = '_blank';
				node.properties.rel = ['noopener', 'noreferrer'];
			}
		});
	};
}

function mdastText(node) {
	if (!node) return '';
	if (node.type === 'text' || node.type === 'inlineCode') return node.value;
	if (node.type === 'inlineMath') return '';
	if (Array.isArray(node.children)) return node.children.map(mdastText).join('');
	return '';
}

function makeExcerpt(tree) {
	for (const node of tree.children) {
		if (node.type !== 'paragraph') continue;
		const text = mdastText(node).replace(/\s+/g, ' ').trim();
		if (text.length < 50) continue;
		if (text.length <= 165) return text;
		const cut = text.slice(0, 165);
		const space = cut.lastIndexOf(' ');
		return cut.slice(0, space > 90 ? space : 160).replace(/[,.;:—-]+\s*$/, '') + '…';
	}
	return '';
}

function countWords(tree) {
	const text = mdastText(tree);
	return text.split(/\s+/).filter((w) => /[0-9A-Za-zА-Яа-я]/.test(w)).length;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const indexRaw = fs.readFileSync(path.join(CONTENT_DIR, '00_Индекс.md'), 'utf8');
const library = parseIndex(indexRaw);
const totalMatch = indexRaw.match(/(\d+)\s+тематические заметки/);
const totalNotesInLibrary = totalMatch ? Number(totalMatch[1]) : [...library.values()].reduce((s, x) => s + x.total, 0);

const included = [];
for (const dir of fs.readdirSync(CONTENT_DIR, { withFileTypes: true })) {
	if (!dir.isDirectory()) continue;
	const sectionId = dir.name.match(/^(\d+)_/)?.[1];
	if (!sectionId) continue;
	for (const file of fs.readdirSync(path.join(CONTENT_DIR, dir.name)).filter((f) => f.endsWith('.md'))) {
		const title = file.replace(/\.md$/, '');
		included.push({ folder: dir.name, sectionId, title, file: path.join(CONTENT_DIR, dir.name, file) });
	}
}

// Slugs
const usedSlugs = new Map();
for (const item of included) {
	const slug = SLUG_OVERRIDES[item.title] ?? slugify(item.title);
	if (!slug) throw new Error('Пустой slug для заметки: ' + item.title);
	if (usedSlugs.has(slug)) throw new Error('Дубликат slug "' + slug + '": ' + usedSlugs.get(slug) + ' и ' + item.title);
	usedSlugs.set(slug, item.title);
	item.slug = slug;
}
const resolveNote = (name) => {
	const found = included.find((n) => n.title === name);
	if (!found) return undefined;
	return { slug: found.slug, href: withBase('/notes/' + found.slug + '/') };
};

// Per-note pipeline (toc must be collected per note).
function createProcessor(toc) {
	return unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkMath)
		.use(remarkStripFirstH1)
		.use(remarkWikilinks, resolveNote)
		.use(remarkRehype)
		.use(rehypeStructure, toc)
		.use(rehypeKatex, { throwOnError: true, strict: 'ignore' })
		.use(rehypeStringify);
}

const notes = [];
const linkStats = { resolved: 0, unresolved: 0 };
const unresolvedTargets = new Set();
let katexFailures = 0;

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT_DIR, 'notes'), { recursive: true });

for (const item of included) {
	const raw = fs.readFileSync(item.file, 'utf8');
	const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);
	const mdast = parser.parse(raw);
	if (mdast.children.length && mdast.children[0].type === 'heading' && mdast.children[0].depth === 1) {
		mdast.children.shift();
	}
	const excerpt = makeExcerpt(mdast);
	const words = countWords(mdast);
	const readingTime = Math.max(1, Math.round(words / 180));
	const toc = [];
	const html = String(await createProcessor(toc).process(raw)).replace(/\n/g, ' ').trim();
	if (html.length < 50) throw new Error('Пустой HTML для заметки: ' + item.title);
	if (/<h1[\s>]/.test(html)) throw new Error('В HTML остался H1: ' + item.title);

	// validation: unresolved links are allowed in the demo, but collected for the report
	const rawLinks = [...raw.matchAll(/\[\[([^\[\]\n]+?)\]\]/g)].map((m) => m[1]);
	const htmlHasBrackets = html.includes('[[');
	if (htmlHasBrackets) throw new Error('Необработанные [[ ]] в ' + item.title);
	for (const l of rawLinks) {
		const targetName = l.split('|')[0].split('#')[0].trim();
		if (resolveNote(targetName)) linkStats.resolved++;
		else {
			linkStats.unresolved++;
			unresolvedTargets.add(targetName);
		}
	}

	const libSection = library.get(item.sectionId);
	if (!libSection) throw new Error('Нет раздела ' + item.sectionId + ' в индексе');
	const group = libSection.groups.find((g) => g.notes.includes(item.title));
	const groupTitle = group ? (group.title ?? 'Материалы') : 'Дополнительно';

	const meta = {
		slug: item.slug,
		title: item.title,
		sectionId: item.sectionId,
		sectionTitle: libSection.title,
		group: groupTitle,
		href: withBase('/notes/' + item.slug + '/'),
		readingTime,
		words,
		excerpt
	};
	notes.push({ ...meta, _html: html, _toc: toc, _groupTitle: groupTitle });

	fs.writeFileSync(
		path.join(OUT_DIR, 'notes', item.slug + '.ts'),
		'// AUTO-GENERATED by scripts/build-content.mjs — do not edit.\n' +
			"import type { NoteContent } from '../../content';\n" +
			'const content: NoteContent = ' + JSON.stringify({ html, toc }) + ';\n' +
			'export default content;\n',
		'utf8'
	);
}

// Order notes as in the index; build section tree containing only included notes.
const sectionOrder = [...library.keys()];
const orderedSections = [];
for (const sid of sectionOrder) {
	const libSection = library.get(sid);
	const items = notes.filter((n) => n.sectionId === sid);
	if (!items.length) continue;
	const ordered = [];
	for (const g of libSection.groups) {
		for (const name of g.notes) {
			const found = items.find((n) => n.title === name);
			if (found) ordered.push(found);
		}
	}
	// anything not in the index (should not happen for current content)
	const missing = items.filter((n) => !ordered.includes(n));
	if (missing.length) console.warn('Внимание: в индексе нет заметок:', missing.map((n) => n.title).join(', '));
	ordered.push(...missing);
	const groups = [];
	for (const n of ordered) {
		let grp = groups.find((g) => g.title === n._groupTitle);
		if (!grp) { grp = { title: n._groupTitle, notes: [] }; groups.push(grp); }
		grp.notes.push({ slug: n.slug, title: n.title, href: n.href, sectionId: n.sectionId, sectionTitle: n.sectionTitle, group: n.group, readingTime: n.readingTime, words: n.words, excerpt: n.excerpt });
	}
	orderedSections.push({ id: sid, title: libSection.title, blurb: SECTION_BLURB[sid] ?? '', count: ordered.length, groups });
}

const flat = orderedSections.flatMap((s) => s.groups.flatMap((g) => g.notes));

const manifest = {
	site: {
		title: SITE.title,
		subtitle: SITE.subtitle,
		repo: SITE.repo,
		base: BASE,
		homeHref,
		totalNotes: totalNotesInLibrary,
		includedCount: flat.length,
		sectionsCount: orderedSections.length
	},
	sections: orderedSections,
	notes: flat
};

fs.writeFileSync(
	path.join(OUT_DIR, 'manifest.ts'),
	'// AUTO-GENERATED by scripts/build-content.mjs — do not edit.\n' +
		"import type { Manifest } from '../content';\n" +
		'export const manifest: Manifest = ' + JSON.stringify(manifest, null, '\t') + ';\n',
	'utf8'
);

const linkTotal = linkStats.resolved + linkStats.unresolved;
console.log('[content] notes: ' + flat.length + ' of ' + totalNotesInLibrary + '; sections: ' + orderedSections.length);
console.log('[content] wikilinks: ' + linkTotal + ' total, ' + linkStats.resolved + ' resolved, ' + linkStats.unresolved + ' demo-unresolved (' + unresolvedTargets.size + ' unique)');
if (process.env.CONTENT_DEBUG) console.log('[content] unresolved:', [...unresolvedTargets].join(', '));
