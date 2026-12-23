<script lang="ts">
	import { ALPHABET } from '#lib/caesar';

	let { size = 520, shift = 3, highlight = 0 }: { size?: number; shift?: number; highlight?: number } = $props();

	const R = 260;
	const STEP = 360 / ALPHABET.length;
	const OUTER_RADIUS = 211;
	const INNER_RADIUS = 139;

	const normalizedShift = $derived(((shift % ALPHABET.length) + ALPHABET.length) % ALPHABET.length);

	const letters = $derived([...ALPHABET].map((char, index) => {
		const angle = index * STEP;
		const rad = (angle * Math.PI) / 180;
		return {
			index,
			char,
			encoded: ALPHABET[(index + normalizedShift) % ALPHABET.length],
			angle,
			outerX: R + OUTER_RADIUS * Math.sin(rad),
			outerY: R - OUTER_RADIUS * Math.cos(rad),
			innerX: R + INNER_RADIUS * Math.sin(rad),
			innerY: R - INNER_RADIUS * Math.cos(rad)
		};
	}));

	const ticks = Array.from({ length: ALPHABET.length }, (_, index) => {
		const rad = ((index + 0.5) * STEP * Math.PI) / 180;
		return {
			x1: R + 236 * Math.sin(rad),
			y1: R - 236 * Math.cos(rad),
			x2: R + 244 * Math.sin(rad),
			y2: R - 244 * Math.cos(rad)
		};
	});

	const active = $derived(letters[((highlight % ALPHABET.length) + ALPHABET.length) % ALPHABET.length]);
	const label = $derived(`Шифровальный круг Цезаря: сдвиг на ${normalizedShift} позиций, буква ${active.char} переходит в ${active.encoded}`);
</script>

<svg class="dial" viewBox="0 0 520 520" width={size} height={size} role="img" aria-label={label}>
	<circle cx={R} cy={R} r="244" fill="var(--surface)" stroke="var(--line)" stroke-width="1.4" />
	<circle cx={R} cy={R} r="232" fill="none" stroke="var(--line-soft)" stroke-width="1" />

	{#each ticks as tick, i (i)}
		<line x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} stroke="var(--line)" stroke-width="1.1" />
	{/each}

	<circle cx={R} cy={R} r="178" fill="var(--bg)" stroke="var(--accent)" stroke-opacity="0.5" stroke-width="1.1" />
	<circle cx={R} cy={R} r="171" fill="none" stroke="var(--line-soft)" stroke-width="1" />

	{#each letters as letter (letter.index)}
		<text
			x={letter.outerX}
			y={letter.outerY}
			transform={`rotate(${letter.angle} ${letter.outerX} ${letter.outerY})`}
			class="ring-letter outer {letter.index === active.index ? 'active' : ''}"
			text-anchor="middle"
			dominant-baseline="central"
		>{letter.char}</text>
		<text
			x={letter.innerX}
			y={letter.innerY}
			transform={`rotate(${letter.angle} ${letter.innerX} ${letter.innerY})`}
			class="ring-letter inner {letter.index === active.index ? 'active' : ''}"
			text-anchor="middle"
			dominant-baseline="central"
		>{letter.encoded}</text>
	{/each}

	<!-- Highlighted pair: outer plain letter and its encoded inner letter. -->
	<circle cx={active.outerX} cy={active.outerY} r="16" fill="var(--accent)" />
	<text
		x={active.outerX}
		y={active.outerY}
		transform={`rotate(${active.angle} ${active.outerX} ${active.outerY})`}
		class="ring-letter outer active"
		text-anchor="middle"
		dominant-baseline="central"
	>{active.char}</text>
	<circle cx={active.innerX} cy={active.innerY} r="16" fill="var(--accent)" />
	<text
		x={active.innerX}
		y={active.innerY}
		transform={`rotate(${active.angle} ${active.innerX} ${active.innerY})`}
		class="ring-letter inner active"
		text-anchor="middle"
		dominant-baseline="central"
	>{active.encoded}</text>

	<circle cx={R} cy={R} r="101" fill="var(--accent-soft)" stroke="var(--line)" stroke-width="1" />
	<circle cx={R} cy={R} r="93" fill="none" stroke="var(--accent)" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round" />

	<text x={R} y="246" text-anchor="middle" class="center-caption">сдвиг</text>
	<text x={R} y="300" text-anchor="middle" class="center-value">{normalizedShift}</text>
	<text x={R} y="326" text-anchor="middle" class="center-caption">позиций</text>
</svg>

<style>
	.dial {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}

	.ring-letter {
		font-family: var(--font-ui);
		font-weight: 650;
		fill: var(--ink-soft);
	}

	.ring-letter.outer {
		font-size: 17px;
	}

	.ring-letter.inner {
		font-size: 16px;
		fill: var(--ink);
	}

	.ring-letter.active {
		fill: var(--bg);
		font-weight: 750;
	}

	.center-caption {
		font-family: var(--font-ui);
		font-size: 10px;
		font-weight: 650;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		fill: var(--muted);
	}

	.center-value {
		font-family: var(--font-display);
		font-size: 56px;
		font-weight: 600;
		fill: var(--ink);
	}
</style>
