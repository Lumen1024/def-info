<script lang="ts">
	import Icon from './Icon.svelte';

	function toggle() {
		const root = document.documentElement;
		const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
		root.dataset.theme = next;
		try {
			localStorage.setItem('def-info-theme', next);
		} catch {
			// localStorage may be unavailable (private mode, blocked cookies) — the theme still switches.
		}
	}
</script>

<button
	class="theme-toggle"
	type="button"
	onclick={toggle}
	aria-label="Переключить светлую и тёмную тему"
	title="Светлая или тёмная тема"
>
	<span class="sun"><Icon name="sun" size={18} /></span>
	<span class="moon"><Icon name="moon" size={17} /></span>
</button>

<style>
	.theme-toggle {
		display: grid;
		place-items: center;
		width: 2.3rem;
		height: 2.3rem;
		padding: 0;
		flex-shrink: 0;
		color: var(--ink-soft);
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 50%;
		cursor: pointer;
		transition:
			color 0.18s ease,
			border-color 0.18s ease,
			background 0.18s ease;
	}
	.theme-toggle:hover {
		color: var(--accent-strong);
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.sun,
	.moon {
		display: grid;
		place-items: center;
	}
	.moon {
		display: none;
	}
	:global(html[data-theme='dark']) .sun {
		display: none;
	}
	:global(html[data-theme='dark']) .moon {
		display: grid;
	}
</style>
