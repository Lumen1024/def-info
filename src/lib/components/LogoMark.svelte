<script lang="ts">
	let { size = 44 }: { size?: number } = $props();
</script>

<svg
	class="logo-mark"
	width={size}
	height={size}
	viewBox="0 0 48 48"
	role="img"
	aria-label="Знак конспекта"
>
	<circle cx="24" cy="24" r="22.25" fill="var(--accent-soft)" stroke="currentColor" stroke-opacity="0.28" />
	<circle
		cx="24"
		cy="24"
		r="18.25"
		fill="none"
		stroke="currentColor"
		stroke-opacity="0.38"
		stroke-width="0.9"
		stroke-dasharray="1 3.05"
		stroke-linecap="round"
	/>
	<text
		x="24"
		y="31.4"
		text-anchor="middle"
		font-family="'Playfair Display Variable', Georgia, serif"
		font-size="25"
		font-weight="700"
		fill="currentColor"
	>З</text
	>
	<circle cx="35.6" cy="15.2" r="2.1" fill="var(--accent)" />
</svg>

<style>
	.logo-mark {
		display: block;
		flex-shrink: 0;
		color: var(--ink);
	}
</style>
