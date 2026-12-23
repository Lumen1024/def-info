<script lang="ts">
	import { manifest } from '#lib/generated/manifest';
	import CipherDial from '#lib/components/CipherDial.svelte';
	import Icon from '#lib/components/Icon.svelte';

	const startNote = manifest.notes[0];
	const caesarNote = manifest.notes.find((note) => note.slug === 'shifr-tsezarya');
	const dhNote = manifest.notes.find((note) => note.slug === 'sistema-diffi-hellmana');
	const kerckhoffsNote = manifest.notes.find((note) => note.slug === 'printsipy-kerkgoffsa');

	function notesWord(count: number): string {
		const mod10 = count % 10;
		const mod100 = count % 100;
		if (mod10 === 1 && mod100 !== 11) return 'заметка';
		if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'заметки';
		return 'заметок';
	}
</script>

<svelte:head>
	<title>Защита информации — учебный конспект</title>
	<meta
		name="description"
		content="Учебный конспект по защите информации: криптография, математика, обмен ключами и RSA — с формулами, схемами и интерактивными моделями."
	/>
</svelte:head>

<div class="home">
	<section class="hero" aria-labelledby="hero-title">
		<div class="hero-copy">
			<p class="eyebrow">
				<span>Учебный конспект</span>
				<span class="eyebrow-sep" aria-hidden="true"></span>
				<span>Демо-выпуск</span>
			</p>
			<h1 id="hero-title">
				<span class="title-line">Защита</span>
				<em>информации</em>
			</h1>
			<p class="lead">
				Криптография, математика и протоколы открытых ключей — в связных заметках с формулами,
				схемами и интерактивными моделями.
			</p>
			<div class="hero-actions">
				<a class="button primary" href={startNote.href}>
					<span>Начать с основ</span>
					<Icon name="arrow-right" size={17} />
				</a>
				<a class="button ghost" href="#program">
					<span>Смотреть программу</span>
					<span class="button-badge">{manifest.site.includedCount}</span>
				</a>
			</div>
			<dl class="hero-stats">
				<div class="stat">
					<dt>раздела</dt>
					<dd>{manifest.sections.length}</dd>
				</div>
				<div class="stat">
					<dt>заметки в демо</dt>
					<dd>{manifest.site.includedCount}</dd>
				</div>
				<div class="stat">
					<dt>в полном конспекте</dt>
					<dd>{manifest.site.totalNotes}</dd>
				</div>
			</dl>
		</div>

		<figure class="hero-art">
			<div class="dial-wrap">
				<CipherDial size={520} shift={3} highlight={0} />
			</div>
			<figcaption>
				Шифровальный круг Цезаря. При сдвиге на три позиции буква А становится Г.
			</figcaption>
		</figure>
	</section>

	<section class="principle" aria-labelledby="principle-label">
		<div class="principle-inner">
			<span class="quote-mark" aria-hidden="true">“</span>
			<div class="quote-content">
				<p class="principle-kicker" id="principle-label">Основной принцип Керкгоффса</p>
				<blockquote>Чем меньше секретов содержит система, тем выше её безопасность.</blockquote>
				{#if kerckhoffsNote}
					<a class="inline-link" href={kerckhoffsNote.href}>
						Читать шесть принципов
						<Icon name="arrow-right" size={15} />
					</a>
				{/if}
			</div>
		</div>
	</section>

	<section class="section practice" id="practice" aria-labelledby="practice-title">
		<header class="section-heading">
			<div>
				<p class="kicker">Попробовать руками</p>
				<h2 id="practice-title">Формулы, которые можно проверить</h2>
			</div>
			<p class="section-aside">
				Две интерактивные модели уже работают. Меняйте параметры — результат пересчитывается сразу.
			</p>
		</header>

		<div class="practice-grid">
			{#if caesarNote}
				<article class="practice-card">
					<div class="practice-top">
						<span class="practice-number">Модель 01</span>
						<span class="practice-tag">Классический шифр</span>
					</div>
					<h3>Шифр Цезаря</h3>
					<p>
						Наберите сообщение и выберите сдвиг: модель зашифрует и расшифрует его, а заодно
						покажет, почему такой шифр легко перебрать.
					</p>
					<p class="practice-sample" aria-hidden="true">
						<span>ПЕРЕМЕНА</span>
						<span class="sample-arrow">→</span>
						<span>ТИУИПИРГ</span>
					</p>
					<a class="practice-link" href={caesarNote.href}>
						Открыть модель
						<Icon name="arrow-right" size={16} />
					</a>
				</article>
			{/if}

			{#if dhNote}
				<article class="practice-card">
					<div class="practice-top">
						<span class="practice-number">Модель 02</span>
						<span class="practice-tag">Открытый ключ</span>
					</div>
					<h3>Диффи — Хеллман</h3>
					<p>
						Подберите секретные показатели Алисы и Боба и убедитесь: из разных вычислений
						получается один и тот же общий секрет.
					</p>
					<p class="practice-sample" aria-hidden="true">
						<span>p = 23 · g = 5</span>
						<span class="sample-arrow">→</span>
						<span>Z = 10</span>
					</p>
					<a class="practice-link" href={dhNote.href}>
						Открыть модель
						<Icon name="arrow-right" size={16} />
					</a>
				</article>
			{/if}
		</div>
	</section>

	<section class="section program" id="program" aria-labelledby="program-title">
		<header class="section-heading">
			<div>
				<p class="kicker">Программа демо</p>
				<h2 id="program-title">Четыре раздела — от основ до RSA</h2>
			</div>
			<p class="section-aside">
				Демо-версия показывает <strong>{manifest.site.includedCount} заметки из {manifest.site.totalNotes}</strong>:
				структура уже собрана, остальные темы присоединятся к ней без перестройки сайта.
			</p>
		</header>

		<div class="program-grid">
			{#each manifest.sections as section (section.id)}
				<article class="section-card">
					<div class="card-head">
						<span class="card-index" aria-hidden="true">{section.id}</span>
						<span class="card-count">{section.count} {notesWord(section.count)}</span>
					</div>
					<h3>{section.title}</h3>
					<p class="card-blurb">{section.blurb}</p>
					<div class="card-groups">
						{#each section.groups as group (group.title)}
							<div class="card-group">
								<p class="group-label">{group.title}</p>
								<ul>
									{#each group.notes as note (note.slug)}
										<li>
											<a href={note.href}>
												<span class="note-dot" aria-hidden="true"></span>
												<span class="note-title">{note.title}</span>
												<Icon name="arrow-right" size={14} />
											</a>
										</li>
									{/each}
								</ul>
							</div>
						{/each}
					</div>
				</article>
			{/each}
		</div>

		<p class="demo-footnote">
			Это первая открытая версия конспекта. Поиск, навигация, интерактивные модели и вёрстка
			уже готовы к пополнению — следующие заметки появятся без изменения дизайна.
		</p>
	</section>
</div>

<style>
	.home {
		padding-bottom: 3.4rem;
	}

	/* ---------- Hero ---------- */

	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
		align-items: center;
		gap: 2rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 3.5rem 3rem 3rem;
	}

	.hero-copy {
		min-width: 0;
	}

	.eyebrow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem;
		font-family: var(--font-ui);
		font-size: 0.67rem;
		font-weight: 700;
		letter-spacing: 0.17em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.eyebrow-sep {
		width: 1.9rem;
		height: 1px;
		background: var(--accent);
		opacity: 0.8;
	}

	.hero h1 {
		margin: 1.25rem 0 1.45rem;
		font-size: clamp(3.05rem, 5.4vw, 4.75rem);
		font-weight: 560;
		line-height: 0.98;
		letter-spacing: -0.025em;
	}

	.hero h1 .title-line {
		display: block;
	}

	.hero h1 em {
		display: block;
		font-style: italic;
		font-weight: 500;
		letter-spacing: -0.03em;
		color: var(--accent-strong);
	}

	.lead {
		max-width: 34rem;
		margin-bottom: 1.8rem;
		font-size: 1.12rem;
		line-height: 1.7;
		color: var(--ink-soft);
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
	}

	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		min-height: 2.95rem;
		padding: 0.6rem 1.1rem;
		font-family: var(--font-ui);
		font-size: 0.86rem;
		font-weight: 680;
		line-height: 1.25;
		text-decoration: none;
		border-radius: 0.68rem;
		transition:
			background-color 0.16s ease,
			border-color 0.16s ease,
			color 0.16s ease,
			box-shadow 0.16s ease,
			transform 0.16s ease;
	}

	.button :global(svg) {
		transition: transform 0.16s ease;
	}

	.button.primary {
		color: var(--bg);
		background: var(--accent-strong);
		border: 1px solid var(--accent-strong);
		box-shadow: var(--shadow-sm);
	}

	.button.primary:hover {
		background: var(--accent);
		border-color: var(--accent);
		transform: translateY(-1px);
	}

	.button.primary:hover :global(svg) {
		transform: translateX(3px);
	}

	.button.ghost {
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--line);
	}

	.button.ghost:hover {
		background: var(--surface);
		border-color: var(--accent);
		color: var(--accent-strong);
	}

	.button-badge {
		display: inline-grid;
		place-items: center;
		min-width: 1.45rem;
		height: 1.35rem;
		padding: 0 0.3rem;
		font-size: 0.68rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-radius: 99px;
	}

	.hero-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 1.1rem 2rem;
		max-width: 34rem;
		margin-top: 2.3rem;
		padding-top: 1.2rem;
		border-top: 1px solid var(--line);
	}

	.stat {
		display: flex;
		flex-direction: column-reverse;
		gap: 0.12rem;
		padding-left: 1rem;
		border-left: 1px solid var(--line);
	}

	.stat:first-child {
		padding-left: 0;
		border-left: 0;
	}

	.stat dd {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.85rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		color: var(--ink);
	}

	.stat dt {
		font-family: var(--font-ui);
		font-size: 0.65rem;
		font-weight: 650;
		line-height: 1.35;
		letter-spacing: 0.045em;
		color: var(--muted);
	}

	.hero-art {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.7rem;
		min-width: 0;
		margin: 0;
	}

	.dial-wrap {
		position: relative;
		isolation: isolate;
		width: min(100%, 31rem);
	}

	.dial-wrap::before {
		position: absolute;
		inset: 2%;
		z-index: -1;
		content: '';
		background: radial-gradient(circle, var(--accent-soft) 0%, transparent 68%);
		border-radius: 50%;
		opacity: 0.9;
	}

	.hero-art figcaption {
		max-width: 25rem;
		font-family: var(--font-ui);
		font-size: 0.73rem;
		font-weight: 500;
		line-height: 1.55;
		text-align: center;
		color: var(--muted);
	}

	.hero-art figcaption::before {
		display: inline-block;
		width: 0.38rem;
		height: 0.38rem;
		margin-right: 0.45rem;
		vertical-align: middle;
		content: '';
		background: var(--accent);
		border-radius: 50%;
	}

	/* ---------- Principle quote ---------- */

	.principle {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 3rem;
	}

	.principle-inner {
		display: flex;
		align-items: flex-start;
		gap: 1.1rem;
		padding: 2rem 2.2rem 2rem 1.8rem;
		background: var(--surface);
		border: 1px solid var(--line-soft);
		border-radius: 1.1rem;
	}

	.quote-mark {
		flex-shrink: 0;
		margin-top: 0.18rem;
		font-family: var(--font-display);
		font-size: 4.6rem;
		font-weight: 600;
		line-height: 0.75;
		color: var(--accent);
		opacity: 0.55;
	}

	.quote-content {
		min-width: 0;
	}

	.principle-kicker {
		margin-bottom: 0.55rem;
		font-family: var(--font-ui);
		font-size: 0.65rem;
		font-weight: 700;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.quote-content blockquote {
		max-width: 48rem;
		font-family: var(--font-display);
		font-size: clamp(1.3rem, 2.1vw, 1.8rem);
		font-style: italic;
		font-weight: 500;
		line-height: 1.42;
		color: var(--ink);
	}

	.inline-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.8rem;
		font-family: var(--font-ui);
		font-size: 0.79rem;
		font-weight: 680;
		color: var(--accent-strong);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}

	.inline-link :global(svg) {
		transition: transform 0.16s ease;
	}

	.inline-link:hover :global(svg) {
		transform: translateX(3px);
	}

	/* ---------- Shared section headers ---------- */

	.section {
		max-width: 76rem;
		margin: 0 auto;
		padding: 3.9rem 3rem 0;
	}

	.section-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.9rem 3rem;
		margin-bottom: 1.65rem;
	}

	.kicker {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin-bottom: 0.65rem;
		font-family: var(--font-ui);
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.17em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.kicker::before {
		width: 1.35rem;
		height: 1px;
		content: '';
		background: var(--accent);
	}

	.section-heading h2 {
		max-width: 42rem;
		font-size: clamp(1.9rem, 3.1vw, 2.65rem);
		font-weight: 580;
		line-height: 1.14;
		letter-spacing: -0.018em;
	}

	.section-aside {
		max-width: 24rem;
		font-family: var(--font-ui);
		font-size: 0.83rem;
		font-weight: 500;
		line-height: 1.68;
		color: var(--muted);
	}

	.section-aside strong {
		font-weight: 700;
		color: var(--ink-soft);
	}

	/* ---------- Interactive models ---------- */

	.practice-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.15rem;
	}

	.practice-card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding: 1.55rem 1.6rem 1.4rem;
		overflow: hidden;
		background: var(--surface);
		border: 1px solid var(--line-soft);
		border-radius: 1.05rem;
	}

	.practice-card::before {
		position: absolute;
		top: -7rem;
		right: -5rem;
		width: 17rem;
		height: 17rem;
		pointer-events: none;
		content: '';
		background: radial-gradient(circle, var(--accent-soft) 0%, transparent 68%);
		opacity: 0.9;
	}

	.practice-card > * {
		position: relative;
	}

	.practice-top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem 1rem;
		width: 100%;
		margin-bottom: 0.65rem;
		font-family: var(--font-ui);
	}

	.practice-number {
		font-family: var(--font-display);
		font-size: 0.92rem;
		font-style: italic;
		font-weight: 500;
		color: var(--accent-strong);
	}

	.practice-tag {
		padding: 0.2rem 0.55rem;
		font-size: 0.61rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--muted);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 99px;
	}

	.practice-card h3 {
		margin-bottom: 0.55rem;
		font-size: 1.62rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.01em;
	}

	.practice-card p {
		max-width: 31rem;
		font-size: 0.95rem;
		line-height: 1.68;
		color: var(--ink-soft);
	}

	.practice-card .practice-sample {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.55rem;
		max-width: 100%;
		margin: 0.9rem 0 0.75rem;
		padding: 0.5rem 0.78rem;
		font-family: var(--font-ui);
		font-size: 0.76rem;
		font-weight: 650;
		line-height: 1.5;
		letter-spacing: 0.035em;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.55rem;
	}

	.sample-arrow {
		color: var(--accent);
		font-size: 0.95rem;
		line-height: 1;
	}

	.practice-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: auto;
		padding-top: 0.15rem;
		font-family: var(--font-ui);
		font-size: 0.82rem;
		font-weight: 700;
		color: var(--accent-strong);
		text-decoration: none;
	}

	.practice-link :global(svg) {
		transition: transform 0.16s ease;
	}

	.practice-link:hover :global(svg) {
		transform: translateX(3px);
	}

	/* ---------- Program cards ---------- */

	.program-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.15rem;
		align-items: stretch;
	}

	.section-card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 1.5rem 1.55rem 1.45rem;
		background: var(--surface);
		border: 1px solid var(--line-soft);
		border-radius: 1.05rem;
		transition:
			border-color 0.18s ease,
			box-shadow 0.18s ease,
			transform 0.18s ease;
	}

	.section-card:hover {
		border-color: var(--line);
		box-shadow: var(--shadow-sm);
		transform: translateY(-2px);
	}

	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.8rem;
		padding-bottom: 0.7rem;
		border-bottom: 1px solid var(--line-soft);
	}

	.card-index {
		font-family: var(--font-display);
		font-size: 1.2rem;
		font-style: italic;
		font-weight: 500;
		line-height: 1;
		color: var(--accent-strong);
	}

	.card-count {
		padding: 0.16rem 0.55rem;
		font-family: var(--font-ui);
		font-size: 0.64rem;
		font-weight: 650;
		letter-spacing: 0.035em;
		color: var(--muted);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 99px;
	}

	.section-card h3 {
		margin-bottom: 0.5rem;
		font-size: clamp(1.4rem, 2vw, 1.68rem);
		font-weight: 600;
		line-height: 1.22;
		letter-spacing: -0.012em;
	}

	.card-blurb {
		margin-bottom: 0.85rem;
		font-size: 0.92rem;
		line-height: 1.65;
		color: var(--muted);
	}

	.card-groups {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		flex: 1;
	}

	.group-label {
		margin: 0.35rem 0 0.25rem;
		font-family: var(--font-ui);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.card-group ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card-group li {
		margin: 0;
		padding: 0;
	}

	.card-group li::marker {
		content: '';
	}

	.card-group a {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		padding: 0.38rem 0;
		font-family: var(--font-ui);
		font-size: 0.855rem;
		font-weight: 550;
		line-height: 1.42;
		color: var(--ink-soft);
		text-decoration: none;
		border-bottom: 1px solid var(--line-soft);
		transition: color 0.15s ease;
	}

	.card-group li:last-child a {
		border-bottom: 0;
	}

	.card-group a:hover {
		color: var(--accent-strong);
	}

	.note-dot {
		flex-shrink: 0;
		width: 0.28rem;
		height: 0.28rem;
		margin-top: 0.1rem;
		background: var(--line);
		border-radius: 50%;
		transition: background-color 0.15s ease;
	}

	.card-group a:hover .note-dot {
		background: var(--accent);
	}

	.note-title {
		flex: 1;
		min-width: 0;
	}

	.card-group a :global(svg) {
		flex-shrink: 0;
		align-self: center;
		color: var(--accent);
		opacity: 0;
		transform: translateX(-3px);
		transition:
			opacity 0.15s ease,
			transform 0.15s ease;
	}

	.card-group a:hover :global(svg) {
		opacity: 1;
		transform: translateX(0);
	}

	.demo-footnote {
		max-width: 45rem;
		margin-top: 1.5rem;
		padding-left: 0.95rem;
		font-family: var(--font-ui);
		font-size: 0.79rem;
		line-height: 1.7;
		color: var(--muted);
		border-left: 2px solid var(--line);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 1279px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			gap: 2rem;
			padding-top: 2.9rem;
			padding-bottom: 2.7rem;
		}

		.hero-copy {
			max-width: 43rem;
		}

		.dial-wrap {
			width: min(82vw, 27rem);
		}
	}

	@media (max-width: 1023px) {
		.hero,
		.section {
			padding-right: 1.25rem;
			padding-left: 1.25rem;
		}

		.hero {
			padding-top: 2.5rem;
			padding-bottom: 2.1rem;
		}

		.principle {
			padding: 0 1.25rem;
		}

		.section {
			padding-top: 2.9rem;
		}

		.section-heading {
			align-items: flex-start;
			flex-direction: column;
			gap: 0.75rem;
		}

		.section-aside {
			max-width: 36rem;
		}

		.practice-grid,
		.program-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 640px) {
		.home {
			padding-bottom: 2.6rem;
		}

		.hero {
			gap: 1.7rem;
		}

		.hero h1 {
			margin-top: 1rem;
			margin-bottom: 1.15rem;
		}

		.lead {
			font-size: 1.03rem;
		}

		.hero-actions {
			gap: 0.55rem;
		}

		.button {
			flex: 1 1 auto;
			padding-right: 0.85rem;
			padding-left: 0.85rem;
		}

		.hero-stats {
			gap: 0.85rem 1.05rem;
			margin-top: 1.8rem;
		}

		.stat {
			padding-left: 0.8rem;
		}

		.stat dd {
			font-size: 1.55rem;
		}

		.stat dt {
			font-size: 0.59rem;
		}

		.principle-inner {
			gap: 0.75rem;
			padding: 1.35rem 1.15rem 1.4rem 1rem;
		}

		.quote-mark {
			font-size: 3.5rem;
		}

		.practice-card,
		.section-card {
			padding: 1.25rem 1.15rem 1.2rem;
		}

		.practice-card h3 {
			font-size: 1.45rem;
		}

		.section-heading h2 {
			font-size: clamp(1.7rem, 7vw, 2.2rem);
		}

		.card-group a {
			padding: 0.45rem 0;
		}
	}
</style>
