<script lang="ts">
	import '@fontsource-variable/playfair-display/wght.css';
	import '@fontsource-variable/playfair-display/wght-italic.css';
	import '@fontsource-variable/literata/wght.css';
	import '@fontsource-variable/literata/wght-italic.css';
	import '@fontsource-variable/manrope/wght.css';
	import 'katex/dist/katex.min.css';
	import '../app.css';

	import { onMount, tick } from 'svelte';
	import { manifest } from '#lib/generated/manifest';
	import Icon from '#lib/components/Icon.svelte';
	import LogoMark from '#lib/components/LogoMark.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';

	let { children } = $props();

	let sidebarOpen = $state(false);
	let isDesktop = $state(false);
	let menuButton = $state<HTMLButtonElement>();

	onMount(() => {
		const mq = window.matchMedia('(min-width: 1024px)');
		const sync = () => {
			isDesktop = mq.matches;
			sidebarOpen = mq.matches;
		};
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	});

	// Lock page scroll behind the off-canvas sidebar on small screens.
	$effect(() => {
		const locked = sidebarOpen && !isDesktop;
		document.documentElement.classList.toggle('nav-open', locked);
		return () => document.documentElement.classList.remove('nav-open');
	});

	// Escape closes the mobile navigation.
	$effect(() => {
		if (!sidebarOpen || isDesktop) return;
		const onKeydown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				sidebarOpen = false;
				menuButton?.focus();
			}
		};
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});

	async function openSidebar() {
		sidebarOpen = true;
		await tick();
		document.getElementById('sidebar')?.focus();
	}

	function closeSidebarOnNavigate() {
		if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
			sidebarOpen = false;
		}
	}
</script>

<a class="skip-link" href="#main">К содержанию</a>

<div class="app-shell">
	<Sidebar open={sidebarOpen} inert={!sidebarOpen} onclose={closeSidebarOnNavigate} />

	{#if sidebarOpen && !isDesktop}
		<button
			class="scrim"
			type="button"
			tabindex="-1"
			aria-label="Закрыть навигацию"
			onclick={() => (sidebarOpen = false)}
		></button>
	{/if}

	<div class="content-shell" inert={sidebarOpen && !isDesktop}>
		<header class="mobile-bar">
			<button
				bind:this={menuButton}
				class="menu-button"
				type="button"
				aria-label="Открыть навигацию"
				aria-controls="sidebar"
				aria-expanded={sidebarOpen}
				onclick={openSidebar}
			>
				<Icon name="menu" size={21} />
			</button>
			<a class="mobile-brand" href={manifest.site.homeHref}>
				<LogoMark size={29} />
				<span>{manifest.site.title}</span>
			</a>
			<ThemeToggle />
		</header>

		<main id="main" tabindex="-1">
			{@render children()}
		</main>

		<footer class="site-footer">
			<span>Учебный конспект · демо-выпуск · {manifest.site.includedCount} из {manifest.site.totalNotes} заметок</span>
			<a href={manifest.site.repo} target="_blank" rel="noopener noreferrer">
				<Icon name="github" size={15} />
				<span>Исходный код</span>
			</a>
		</footer>
	</div>
</div>

<style>
	.app-shell {
		display: flex;
		min-height: 100vh;
	}

	.content-shell {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		min-height: 100vh;
	}

	main {
		flex: 1;
		min-width: 0;
	}

	main:focus {
		outline: none;
	}

	.mobile-bar {
		display: none;
	}

	.scrim {
		position: fixed;
		inset: 0;
		z-index: 70;
		width: 100%;
		height: 100%;
		padding: 0;
		background: var(--scrim);
		border: 0;
		backdrop-filter: blur(2px);
		animation: scrim-in 0.22s ease both;
	}

	@keyframes scrim-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.site-footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1.2rem;
		width: 100%;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1.25rem 3rem 1.7rem;
		font-family: var(--font-ui);
		font-size: 0.73rem;
		font-weight: 500;
		line-height: 1.5;
		color: var(--muted);
		border-top: 1px solid var(--line-soft);
	}

	.site-footer a {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--muted);
		text-decoration: none;
		transition: color 0.16s ease;
	}

	.site-footer a:hover {
		color: var(--accent-strong);
	}

	@media (max-width: 1023px) {
		.mobile-bar {
			position: sticky;
			top: 0;
			z-index: 50;
			display: flex;
			align-items: center;
			gap: 0.6rem;
			padding: 0.58rem 1rem;
			background: var(--bg);
			border-bottom: 1px solid var(--line-soft);
		}

		.menu-button {
			display: grid;
			place-items: center;
			flex-shrink: 0;
			width: 2.35rem;
			height: 2.35rem;
			padding: 0;
			color: var(--ink);
			background: transparent;
			border: 1px solid var(--line);
			border-radius: 50%;
			transition:
				color 0.16s ease,
				background 0.16s ease;
		}

		.menu-button:hover {
			color: var(--accent-strong);
			background: var(--accent-soft);
		}

		.mobile-brand {
			display: flex;
			flex: 1;
			align-items: center;
			gap: 0.45rem;
			min-width: 0;
			color: var(--ink);
			font-family: var(--font-display);
			font-size: 1.07rem;
			font-weight: 650;
			line-height: 1.2;
			letter-spacing: -0.005em;
			text-decoration: none;
		}

		.mobile-brand span {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.site-footer {
			padding: 1.1rem 1.25rem 1.6rem;
		}
	}

	@media (max-width: 520px) {
		.mobile-brand :global(.logo-mark) {
			display: none;
		}
	}
</style>
