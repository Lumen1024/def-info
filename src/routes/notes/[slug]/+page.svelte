<script lang="ts">
	import { manifest } from '#lib/generated/manifest';
	import { tocLabel } from '#lib/content';
	import Icon from '#lib/components/Icon.svelte';
	import CaesarWidget from '#lib/components/CaesarWidget.svelte';
	import DiffieHellmanWidget from '#lib/components/DiffieHellmanWidget.svelte';

	let { data } = $props();

	const note = $derived(data.note);
	const content = $derived(data.content);
	const prev = $derived(data.prev);
	const next = $derived(data.next);

	type WidgetKind = 'caesar' | 'diffie-hellman' | null;

	// The interactive models belong inside the narrative, not after the article.
	// Notes stay ordinary Markdown; only these two demos get a widget spliced in.
	function splitArticle(slug: string, html: string): { before: string; after: string; widget: WidgetKind } {
		let marker = '';
		let widget: WidgetKind = null;

		if (slug === 'shifr-tsezarya') {
			marker = '<h2 id="пример"';
			widget = 'caesar';
		} else if (slug === 'sistema-diffi-hellmana') {
			marker = '<h2 id="связи"';
			widget = 'diffie-hellman';
		}

		if (!widget) return { before: html, after: '', widget: null };

		const at = html.indexOf(marker);
		if (at <= 0) return { before: html, after: '', widget };

		return { before: html.slice(0, at), after: html.slice(at), widget };
	}

	const article = $derived(splitArticle(note.slug, content.html));

	let activeId = $state('');

	// Scroll-spy for the contents rail. Choose the last heading that has
	// crossed the reading line; this also keeps the previous section active
	// while the reader is between headings (for example inside a widget).
	$effect(() => {
		const toc = content.toc;
		activeId = toc[0]?.id ?? '';

		if (typeof window === 'undefined' || !toc.length) return;

		const headings = toc
			.map((item) => document.getElementById(item.id))
			.filter((heading): heading is HTMLElement => heading instanceof HTMLElement);

		if (!headings.length) return;

		let frame = 0;
		const update = () => {
			frame = 0;
			const line = window.innerWidth < 1024 ? 128 : 150;
			let current = headings[0].id;
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= line) current = heading.id;
				else break;
			}
			const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6;
			if (atBottom) current = headings[headings.length - 1].id;
			activeId = current;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});

	function wordsLabel(count: number): string {
		const mod10 = count % 10;
		const mod100 = count % 100;
		if (mod10 === 1 && mod100 !== 11) return count + ' слово';
		if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return count + ' слова';
		return count + ' слов';
	}
</script>

<svelte:head>
	<title>{note.title} — Защита информации</title>
	<meta name="description" content={note.excerpt} />
</svelte:head>

<div class="note-page">
	<nav class="crumbs" aria-label="Навигация по конспекту">
		<a href={manifest.site.homeHref}>
			<Icon name="arrow-left" size={15} />
			<span>Все разделы</span>
		</a>
		<span class="crumb-sep" aria-hidden="true">/</span>
		<span class="crumb-current">{note.sectionId} · {note.sectionTitle}</span>
	</nav>

	<header class="note-header">
		<p class="note-kicker">
			<span class="kicker-index">{note.sectionId}</span>
			<span>{note.group}</span>
		</p>
		<h1 id="note-title">{note.title}</h1>
		<div class="note-info">
			<span class="info-item"><Icon name="book" size={16} /> {note.readingTime} мин чтения</span>
			<span class="info-dot" aria-hidden="true"></span>
			<span class="info-item">{wordsLabel(note.words)}</span>
			<span class="info-dot" aria-hidden="true"></span>
			<span class="info-tag">Демо-версия</span>
		</div>
	</header>

	<div class="note-layout">
		<aside class="toc" aria-label="Содержание заметки">
			<div class="toc-head">
				<span class="toc-kicker">На этой странице</span>
				<span class="toc-count">{content.toc.length}</span>
			</div>
			<nav aria-label="Перейти к разделу">
				<ol class="toc-list">
					{#each content.toc as item (item.id)}
						<li class={item.depth > 2 ? 'is-sub' : undefined}>
							<a
								class="toc-link {activeId === item.id ? 'is-active' : ''}"
								href={'#' + item.id}
								aria-current={activeId === item.id ? 'location' : undefined}
								onclick={() => (activeId = item.id)}
							>
								{tocLabel(item.text)}
							</a>
						</li>
					{/each}
				</ol>
			</nav>
		</aside>

		<article class="note-article" id={'note-' + note.slug} aria-labelledby="note-title">
			<div class="article-body">
				<div class="prose">{@html article.before}</div>

				{#if article.widget === 'caesar'}
					<CaesarWidget />
				{:else if article.widget === 'diffie-hellman'}
					<DiffieHellmanWidget />
				{/if}

				{#if article.after}
					<div class="prose">{@html article.after}</div>
				{/if}
			</div>

			{#if prev || next}
				<nav class="pager" aria-label="Соседние заметки">
					{#if prev}
						<a class="pager-link pager-prev" href={prev.href} rel="prev">
							<span class="pager-dir"><Icon name="arrow-left" size={15} /> Предыдущая</span>
							<span class="pager-title">{prev.title}</span>
							<span class="pager-section">{prev.sectionId} · {prev.sectionTitle}</span>
						</a>
					{/if}
					{#if next}
						<a class="pager-link pager-next" href={next.href} rel="next">
							<span class="pager-dir">Следующая <Icon name="arrow-right" size={15} /></span>
							<span class="pager-title">{next.title}</span>
							<span class="pager-section">{next.sectionId} · {next.sectionTitle}</span>
						</a>
					{/if}
				</nav>
			{/if}
		</article>
	</div>
</div>

<style>
	.note-page {
		width: 100%;
		max-width: 78rem;
		margin: 0 auto;
		padding: 2.25rem 3rem 4.6rem;
	}

	/* ---------- Breadcrumbs ---------- */

	.crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 2.35rem;
		font-family: var(--font-ui);
		font-size: 0.79rem;
		font-weight: 600;
		line-height: 1.5;
		color: var(--muted);
	}

	.crumbs a {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: -0.5rem;
		padding: 0.24rem 0.5rem;
		color: var(--ink-soft);
		text-decoration: none;
		border-radius: 0.45rem;
		transition:
			color 0.16s ease,
			background-color 0.16s ease;
	}

	.crumbs a:hover {
		color: var(--accent-strong);
		background: var(--accent-soft);
	}

	.crumb-sep {
		color: var(--line);
	}

	.crumb-current {
		font-weight: 550;
		color: var(--muted);
	}

	/* ---------- Title block ---------- */

	.note-header {
		max-width: 47rem;
		margin-bottom: 2.65rem;
	}

	.note-header::after {
		content: '';
		display: block;
		width: 2.6rem;
		height: 2px;
		margin-top: 1.85rem;
		background: var(--accent);
		border-radius: 99px;
		opacity: 0.85;
	}

	.note-kicker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem;
		font-family: var(--font-ui);
		font-size: 0.72rem;
		font-weight: 700;
		line-height: 1.4;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.kicker-index {
		display: inline-grid;
		place-items: center;
		min-width: 2.15rem;
		padding: 0.21rem 0.42rem;
		font-size: 0.67rem;
		font-weight: 750;
		letter-spacing: 0.06em;
		background: var(--accent-soft);
		border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent);
		border-radius: 99px;
	}

	h1 {
		margin: 1.05rem 0 1.3rem;
		font-family: var(--font-display);
		font-size: clamp(2.35rem, 4.3vw, 3.85rem);
		font-weight: 600;
		line-height: 1.07;
		letter-spacing: -0.024em;
		color: var(--ink);
		text-wrap: balance;
		/* Long Russian terms must not widen a 320px page. */
		overflow-wrap: break-word;
		hyphens: auto;
	}

	.note-info {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem 0.75rem;
		font-family: var(--font-ui);
		font-size: 0.8rem;
		font-weight: 550;
		line-height: 1.5;
		color: var(--muted);
	}

	.info-item {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
	}

	.info-dot {
		width: 3px;
		height: 3px;
		background: var(--line);
		border-radius: 50%;
	}

	.info-tag {
		padding: 0.14rem 0.52rem;
		font-size: 0.67rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-radius: 99px;
	}

	/* ---------- Article + contents rail ---------- */

	.note-layout {
		display: grid;
		grid-template-columns: minmax(0, 45rem) 13.75rem;
		align-items: start;
		justify-content: space-between;
		gap: 2rem clamp(2rem, 3.5vw, 3.8rem);
	}

	.note-article {
		grid-column: 1;
		grid-row: 1;
		min-width: 0;
	}

	.toc {
		grid-column: 2;
		grid-row: 1;
		position: sticky;
		top: 2.25rem;
		align-self: start;
		min-width: 0;
	}

	.toc-head {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin-bottom: 0.65rem;
		font-family: var(--font-ui);
		font-size: 0.68rem;
		font-weight: 750;
		line-height: 1.4;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.toc-count {
		display: inline-grid;
		place-items: center;
		min-width: 1.25rem;
		height: 1.25rem;
		font-size: 0.63rem;
		font-weight: 700;
		letter-spacing: 0;
		color: var(--muted);
		background: var(--surface-strong);
		border: 1px solid var(--line-soft);
		border-radius: 99px;
	}

	.toc-list {
		display: flex;
		flex-direction: column;
		gap: 0.08rem;
		margin: 0;
		padding: 0;
		list-style: none;
		border-left: 1px solid var(--line-soft);
	}

	.toc-link {
		display: block;
		margin-left: -1px;
		padding: 0.37rem 0.35rem 0.37rem 0.82rem;
		font-family: var(--font-ui);
		font-size: 0.81rem;
		font-weight: 560;
		line-height: 1.45;
		color: var(--muted);
		text-decoration: none;
		border-left: 2px solid transparent;
		border-radius: 0 0.35rem 0.35rem 0;
		transition:
			color 0.16s ease,
			background-color 0.16s ease,
			border-color 0.16s ease;
	}

	.toc-link:hover {
		color: var(--accent-strong);
		background: color-mix(in srgb, var(--accent-soft) 50%, transparent);
	}

	.toc-link.is-active {
		font-weight: 680;
		color: var(--accent-strong);
		background: linear-gradient(90deg, var(--accent-soft), transparent 90%);
		border-left-color: var(--accent);
	}

	.is-sub .toc-link {
		padding-left: 1.45rem;
		font-size: 0.77rem;
	}

	.article-body {
		min-width: 0;
	}

	/* ---------- Previous / next ---------- */

	.pager {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
		margin-top: 3.3rem;
	}

	.pager-link {
		display: flex;
		flex-direction: column;
		gap: 0.34rem;
		min-width: 0;
		padding: 1.02rem 1.18rem 1.1rem;
		color: var(--ink);
		text-decoration: none;
		background: var(--surface);
		border: 1px solid var(--line-soft);
		border-radius: 0.85rem;
		transition:
			border-color 0.18s ease,
			box-shadow 0.18s ease,
			transform 0.18s ease;
	}

	.pager-next {
		grid-column: 2;
		align-items: flex-end;
		text-align: right;
	}

	.pager-dir {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		font-family: var(--font-ui);
		font-size: 0.66rem;
		font-weight: 750;
		line-height: 1.4;
		letter-spacing: 0.11em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.pager-title {
		font-family: var(--font-display);
		font-size: 1.14rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.005em;
		color: var(--ink);
		transition: color 0.18s ease;
	}

	.pager-section {
		font-family: var(--font-ui);
		font-size: 0.7rem;
		font-weight: 520;
		line-height: 1.45;
		color: var(--muted);
	}

	.pager-link:hover {
		border-color: var(--accent);
		box-shadow: var(--shadow-sm);
		transform: translateY(-2px);
	}

	.pager-link:hover .pager-title {
		color: var(--accent-strong);
	}

	/* ---------- Narrower screens: contents becomes a compact strip ---------- */

	@media (max-width: 1279px) {
		.note-page {
			padding: 2rem 2rem 4rem;
		}

		.note-article {
			width: 100%;
			max-width: 45rem;
		}

		.note-layout {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 1.8rem;
		}

		.toc {
			position: static;
			order: 0;
			width: 100%;
			padding: 0.8rem 0.9rem;
			background: var(--surface);
			border: 1px solid var(--line-soft);
			border-radius: 0.8rem;
		}

		.toc-head {
			margin-bottom: 0.45rem;
		}

		.toc-list {
			flex-flow: row wrap;
			gap: 0.2rem 0.35rem;
			padding: 0;
			border-left: 0;
		}

		.toc-link {
			margin-left: 0;
			padding: 0.32rem 0.58rem;
			font-size: 0.77rem;
			border-left: 0;
			border-radius: 0.42rem;
		}

		.toc-link:hover {
			background: var(--accent-soft);
		}

		.toc-link.is-active {
			background: var(--accent-soft);
		}

		.is-sub .toc-link {
			padding-left: 0.58rem;
			font-size: 0.75rem;
		}

		.note-article {
			order: 1;
		}
	}

	@media (max-width: 1023px) {
		.note-article :global(h2),
		.note-article :global(h3) {
			scroll-margin-top: 5.3rem;
		}
	}

	@media (max-width: 640px) {
		.note-page {
			padding: 1.45rem 1.2rem 3.3rem;
		}

		.crumbs {
			margin-bottom: 1.75rem;
			font-size: 0.74rem;
		}

		h1 {
			margin: 0.95rem 0 1.1rem;
			/* Scales with available width so long terms such as «логарифмирование» fit. */
			font-size: clamp(1.8rem, 9vw, 2.95rem);
		}

		.note-header {
			margin-bottom: 1.75rem;
		}

		.note-header::after {
			margin-top: 1.45rem;
		}

		.note-layout {
			gap: 1.45rem;
		}

		.toc {
			padding: 0.7rem 0.75rem;
		}

		.pager {
			gap: 0.7rem;
			margin-top: 2.6rem;
		}

		.pager-link {
			padding: 0.85rem 0.95rem 0.95rem;
		}

		.pager-title {
			font-size: 1rem;
		}
	}

	@media (max-width: 560px) {
		.note-kicker {
			font-size: 0.68rem;
			gap: 0.5rem;
		}

		.note-info {
			gap: 0.35rem 0.55rem;
			font-size: 0.75rem;
		}

		.pager {
			grid-template-columns: 1fr;
		}

		.pager-next {
			grid-column: auto;
			align-items: flex-start;
			text-align: left;
		}
	}
</style>
