<script lang="ts">
	import { page } from '$app/state';
	import { manifest } from '#lib/generated/manifest';
	import Icon from './Icon.svelte';
	import LogoMark from './LogoMark.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	let {
		open = false,
		inert = false,
		onclose
	}: { open?: boolean; inert?: boolean; onclose?: () => void } = $props();

	let query = $state('');
	let searchInput = $state<HTMLInputElement>();
	let openSections = $state<Record<string, boolean>>(
		Object.fromEntries(manifest.sections.map((section) => [section.id, true]))
	);
	let lastActive = $state<string | null>(null);

	const norm = (value: string) => value.toLocaleLowerCase('ru').replace(/ё/g, 'е');

	const currentSlug = $derived(page.url.pathname.replace(/\/+$/, '').split('/').pop() ?? '');
	const activeNote = $derived(manifest.notes.find((note) => note.slug === currentSlug));
	const activeSection = $derived(activeNote?.sectionId ?? null);

	const normalizedQuery = $derived(norm(query.trim()));

	const filteredSections = $derived.by(() => {
		const q = normalizedQuery;
		if (!q) return [];
		return manifest.sections
			.map((section) => {
				const groups = section.groups
					.map((group) => ({
						title: group.title,
						notes: group.notes.filter((note) =>
							norm(`${note.title} ${note.excerpt} ${note.sectionTitle}`).includes(q)
						)
					}))
					.filter((group) => group.notes.length > 0);
				return { id: section.id, title: section.title, groups };
			})
			.filter((section) => section.groups.length > 0);
	});

	const resultCount = $derived(
		filteredSections.reduce(
			(sum, section) => sum + section.groups.reduce((acc, group) => acc + group.notes.length, 0),
			0
		)
	);

	// If the user landed on a note in another section, reveal that section.
	$effect(() => {
		const id = activeSection;
		if (!id) {
			if (lastActive !== null) lastActive = null;
			return;
		}
		if (id !== lastActive) {
			openSections[id] = true;
			lastActive = id;
		}
	});

	const progress = Math.round((manifest.site.includedCount / manifest.site.totalNotes) * 100);

	function toggleSection(id: string) {
		openSections[id] = !openSections[id];
	}

	function clearSearch() {
		query = '';
		searchInput?.focus();
	}
</script>

<aside id="sidebar" class="sidebar {open ? 'open' : ''}" aria-label="Навигация по конспекту" inert={inert}>
	<div class="sidebar-head">
		<a
			class="brand"
			href={manifest.site.homeHref}
			aria-label="На главную — {manifest.site.title}"
			onclick={() => onclose?.()}
		>
			<LogoMark size={42} />
			<span class="brand-text">
				<span class="brand-title">{manifest.site.title}</span>
				<span class="brand-sub">{manifest.site.subtitle}</span>
			</span>
		</a>
		<div class="head-actions">
			<button
				class="sidebar-close"
				type="button"
				aria-label="Закрыть навигацию"
				onclick={() => onclose?.()}
			>
				<Icon name="close" size={19} />
			</button>
			<ThemeToggle />
		</div>
	</div>

	<div class="search-wrap">
		<div class="search-box">
			<span class="search-icon"><Icon name="search" size={17} /></span>
			<input
				bind:this={searchInput}
				bind:value={query}
				type="search"
				placeholder="Поиск по конспекту"
				aria-label="Поиск по заметкам"
				autocomplete="off"
				spellcheck="false"
				onkeydown={(event) => {
					if (event.key === 'Escape' && query) {
						event.stopPropagation();
						clearSearch();
					}
				}}
			/>
			{#if query}
				<button class="search-clear" type="button" aria-label="Очистить поиск" onclick={clearSearch}>
					<Icon name="close" size={13} />
				</button>
			{/if}
		</div>
		<p class="sr-only" aria-live="polite">
			{normalizedQuery ? `Найдено заметок: ${resultCount}` : ''}
		</p>
	</div>

	<nav class="nav" aria-label="Разделы конспекта">
		{#if normalizedQuery}
			{#if resultCount === 0}
				<div class="nav-empty">
					<p>Ничего не нашлось</p>
					<span>Попробуйте «RSA», «ключ» или «Цезарь».</span>
				</div>
			{:else}
				<p class="nav-caption">Поиск</p>
				<p class="search-count">Найдено: <strong>{resultCount}</strong></p>
				{#each filteredSections as section (section.id)}
					<div class="search-section">
						<p class="search-section-title">
							<span class="search-section-id">{section.id}</span>
							{section.title}
						</p>
						{#each section.groups as group}
							<p class="group-title">{group.title}</p>
							<ul class="note-list">
								{#each group.notes as note (note.slug)}
									<li>
										<a class="note-link" href={note.href} onclick={() => onclose?.()}>{note.title}</a>
									</li>
								{/each}
							</ul>
						{/each}
					</div>
				{/each}
			{/if}
		{:else}
			<p class="nav-caption">Содержание</p>
			{#each manifest.sections as section (section.id)}
				<div class="section-block {activeSection === section.id ? 'has-active' : ''}">
					<button
						class="section-toggle"
						type="button"
						aria-expanded={!!openSections[section.id]}
						aria-controls={`section-body-${section.id}`}
						onclick={() => toggleSection(section.id)}
					>
						<span class="section-index">{section.id}</span>
						<span class="section-name">{section.title}</span>
						<span class="section-count">{section.count}</span>
						<span class="section-chevron {openSections[section.id] ? 'rotated' : ''}">
							<Icon name="chevron" size={16} />
						</span>
					</button>
					{#if openSections[section.id]}
						<div class="section-body" id={`section-body-${section.id}`}>
							{#each section.groups as group}
								<p class="group-title">{group.title}</p>
								<ul class="note-list">
									{#each group.notes as note (note.slug)}
										<li>
											<a
												class="note-link {activeNote?.slug === note.slug ? 'is-active' : ''}"
												href={note.href}
												aria-current={activeNote?.slug === note.slug ? 'page' : undefined}
												onclick={() => onclose?.()}
											>
												{note.title}
											</a>
										</li>
									{/each}
								</ul>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		{/if}
	</nav>

	<div class="sidebar-foot">
		<div class="demo-row">
			<span>Демо-набор</span>
			<span>{manifest.site.includedCount} из {manifest.site.totalNotes} заметок</span>
		</div>
		<div class="progress" aria-hidden="true"><span style={`width: ${progress}%`}></span></div>
	</div>
</aside>

<style>
	.sidebar {
		position: sticky;
		top: 0;
		flex: 0 0 var(--sidebar-width);
		display: flex;
		flex-direction: column;
		width: var(--sidebar-width);
		height: 100dvh;
		background: var(--sidebar-bg);
		border-right: 1px solid var(--line);
		z-index: 60;
	}

	.sidebar-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.55rem;
		padding: 1.35rem 1.05rem 1rem 1.2rem;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.62rem;
		min-width: 0;
		color: var(--ink);
		text-decoration: none;
	}

	.brand-title {
		display: block;
		font-family: var(--font-display);
		font-size: 1.15rem;
		font-weight: 650;
		line-height: 1.08;
		letter-spacing: -0.01em;
		transition: color 0.18s ease;
	}

	.brand:hover .brand-title {
		color: var(--accent-strong);
	}

	.brand-sub {
		display: block;
		margin-top: 0.28rem;
		font-family: var(--font-ui);
		font-size: 0.62rem;
		font-weight: 600;
		letter-spacing: 0.155em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.head-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}

	.sidebar-close {
		display: none;
		place-items: center;
		width: 2.3rem;
		height: 2.3rem;
		padding: 0;
		color: var(--ink-soft);
		background: transparent;
		border: 1px solid transparent;
		border-radius: 50%;
		cursor: pointer;
	}

	.sidebar-close:hover {
		color: var(--accent-strong);
		background: var(--accent-soft);
	}

	.search-wrap {
		padding: 0 1.1rem 0.8rem;
	}

	.search-box {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 0.72rem;
		display: grid;
		color: var(--muted);
		pointer-events: none;
	}

	.search-box input {
		width: 100%;
		padding: 0.57rem 2.05rem 0.57rem 2.17rem;
		font-family: var(--font-ui);
		font-size: 0.86rem;
		font-weight: 500;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 0.68rem;
		outline: none;
		transition:
			border-color 0.18s ease,
			box-shadow 0.18s ease;
	}

	.search-box input::placeholder {
		color: var(--muted);
		opacity: 0.85;
	}

	.search-box input::-webkit-search-cancel-button {
		-webkit-appearance: none;
		appearance: none;
	}

	.search-box input:focus {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}

	.search-clear {
		position: absolute;
		right: 0.42rem;
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		padding: 0;
		color: var(--muted);
		background: transparent;
		border: 0;
		border-radius: 50%;
		cursor: pointer;
	}

	.search-clear:hover {
		color: var(--accent-strong);
		background: var(--accent-soft);
	}

	.nav {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0.05rem 1.05rem 1.1rem;
		scrollbar-width: thin;
		scrollbar-color: var(--line) transparent;
	}

	.nav::-webkit-scrollbar {
		width: 6px;
	}

	.nav::-webkit-scrollbar-thumb {
		background: var(--line);
		border-radius: 99px;
	}

	.nav-caption {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin: 0.15rem 0.18rem 0.42rem;
		font-family: var(--font-ui);
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.nav-caption::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--line);
		opacity: 0.7;
	}

	.section-block {
		border-bottom: 1px solid var(--line-soft);
	}

	.section-block:last-child {
		border-bottom: 0;
	}

	.section-toggle {
		display: grid;
		grid-template-columns: 1.72rem minmax(0, 1fr) auto auto;
		align-items: center;
		gap: 0.32rem;
		width: 100%;
		padding: 0.66rem 0.22rem;
		font-family: var(--font-ui);
		text-align: left;
		color: var(--ink);
		background: none;
		border: 0;
		border-radius: 0.45rem;
		cursor: pointer;
	}

	.section-index {
		font-family: var(--font-display);
		font-style: italic;
		font-size: 0.84rem;
		font-weight: 500;
		letter-spacing: 0.01em;
		color: var(--accent-strong);
	}

	.section-name {
		font-size: 0.9rem;
		font-weight: 680;
		line-height: 1.25;
		letter-spacing: -0.005em;
		transition: color 0.18s ease;
	}

	.section-toggle:hover .section-name {
		color: var(--accent-strong);
	}

	.section-count {
		padding: 0.05rem 0.42rem;
		font-size: 0.68rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 999px;
	}

	.section-chevron {
		display: grid;
		color: var(--muted);
		transition: transform 0.2s ease;
	}

	.section-chevron.rotated {
		transform: rotate(180deg);
	}

	.section-body {
		padding-bottom: 0.55rem;
	}

	.group-title {
		margin: 0.68rem 0.28rem 0.18rem 0.24rem;
		font-family: var(--font-ui);
		font-size: 0.63rem;
		font-weight: 650;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.note-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.note-link {
		display: block;
		padding: 0.36rem 0.55rem 0.36rem 0.66rem;
		font-family: var(--font-ui);
		font-size: 0.86rem;
		font-weight: 500;
		line-height: 1.36;
		color: var(--ink-soft);
		text-decoration: none;
		border-left: 2px solid transparent;
		border-radius: 0 0.4rem 0.4rem 0;
		transition:
			color 0.16s ease,
			background 0.16s ease;
	}

	.note-link:hover {
		color: var(--accent-strong);
		background: var(--surface-strong);
	}

	.note-link.is-active {
		/* Selection is shown by colour, background and rule — never by weight:
		   a heavier glyph can wrap a one-line title inside the narrow sidebar. */
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-left-color: var(--accent);
	}

	.search-count {
		margin: 0.2rem 0.15rem 0.55rem;
		font-family: var(--font-ui);
		font-size: 0.78rem;
		color: var(--muted);
	}

	.search-count strong {
		color: var(--accent-strong);
		font-weight: 700;
	}

	.search-section {
		margin-bottom: 0.35rem;
	}

	.search-section-title {
		display: flex;
		align-items: baseline;
		gap: 0.45rem;
		margin: 0.78rem 0.15rem 0.1rem;
		font-family: var(--font-display);
		font-size: 1.02rem;
		font-weight: 600;
		color: var(--ink);
	}

	.search-section-id {
		font-style: italic;
		font-size: 0.82rem;
		color: var(--accent-strong);
	}

	.nav-empty {
		padding: 1.8rem 0.7rem;
		text-align: center;
	}

	.nav-empty p {
		margin: 0 0 0.3rem;
		font-family: var(--font-display);
		font-size: 1.12rem;
		font-weight: 600;
		color: var(--ink);
	}

	.nav-empty span {
		font-family: var(--font-ui);
		font-size: 0.81rem;
		line-height: 1.5;
		color: var(--muted);
	}

	.sidebar-foot {
		display: flex;
		flex-direction: column;
		gap: 0.46rem;
		padding: 0.85rem 1.25rem 1.02rem;
		border-top: 1px solid var(--line);
		font-family: var(--font-ui);
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--muted);
	}

	.demo-row {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.progress {
		height: 3px;
		overflow: hidden;
		background: var(--line-soft);
		border-radius: 99px;
	}

	.progress span {
		display: block;
		height: 100%;
		background: var(--accent);
		border-radius: inherit;
	}

	@media (max-width: 1023px) {
		.sidebar {
			position: fixed;
			inset: 0 auto 0 0;
			width: min(20rem, 88vw);
			max-width: none;
			transform: translateX(-103%);
			visibility: hidden;
			z-index: 80;
			transition:
				transform 0.28s cubic-bezier(0.22, 0.8, 0.26, 1),
				visibility 0.28s;
		}

		.sidebar.open {
			transform: translateX(0);
			visibility: visible;
			box-shadow: var(--shadow-lg);
		}

		.sidebar-close {
			display: grid;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sidebar {
			transition: none;
		}
	}
</style>
