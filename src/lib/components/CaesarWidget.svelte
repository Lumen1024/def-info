<script lang="ts">
	import { ALPHABET, shiftDigits, shiftRussian } from '#lib/caesar';
	import Icon from './Icon.svelte';

	type Mode = 'letters' | 'digits';
	type Direction = 'encrypt' | 'decrypt';

	let mode = $state<Mode>('letters');
	let direction = $state<Direction>('encrypt');
	let input = $state('ПЕРЕМЕНА');
	let key = $state(3);

	const maxKey = $derived(mode === 'letters' ? ALPHABET.length - 1 : 9);
	const modulus = $derived(maxKey + 1);
	const formula = $derived(
		direction === 'encrypt' ? `c = (m + k) mod ${modulus}` : `m = (c − k) mod ${modulus}`
	);

	const output = $derived.by(() => {
		const delta = direction === 'encrypt' ? key : -key;
		return mode === 'letters' ? shiftRussian(input, delta) : shiftDigits(input, delta);
	});

	// A brute-force attack always starts from the ciphertext.
	const cipherText = $derived(direction === 'encrypt' ? output : input);
	const candidates = $derived.by(() =>
		Array.from({ length: maxKey + 1 }, (_, k) => ({
			k,
			text: mode === 'letters' ? shiftRussian(cipherText, -k) : shiftDigits(cipherText, -k)
		}))
	);

	const hint = $derived(
		mode === 'letters'
			? 'А = 0, Б = 1, …, Я = 31. Пробелы, буква Ё и другие символы не меняются.'
			: 'Цифры 0–9; ключ — от 0 до 9. Пробелы и другие символы не меняются.'
	);

	function resetExample(forMode: Mode = mode) {
		key = 3;
		if (forMode === 'letters') {
			input = 'ПЕРЕМЕНА';
			direction = 'encrypt';
		} else {
			input = '26047';
			direction = 'decrypt';
		}
	}

	function setMode(next: Mode) {
		if (next === mode) return;
		mode = next;
		resetExample(next);
	}

	function setDirection(next: Direction) {
		if (next === direction) return;
		const swapped = output;
		direction = next;
		if (swapped !== '') input = swapped;
	}

	function changeKey(delta: number) {
		key = (((key + delta) % modulus) + modulus) % modulus;
	}

	function chooseCandidate(k: number) {
		const cipher = cipherText;
		direction = 'decrypt';
		input = cipher;
		key = k;
	}
</script>

<section class="lab" aria-labelledby="caesar-lab-title">
	<header class="lab-head">
		<div>
			<p class="lab-eyebrow">Интерактивная модель</p>
			<h3 class="lab-title" id="caesar-lab-title">Проверьте шифр на своём тексте</h3>
		</div>
		<button class="reset" type="button" onclick={() => resetExample()}>Сбросить</button>
	</header>

	<div class="lab-controls">
		<div class="segmented" role="group" aria-label="Алфавит">
			<button type="button" aria-pressed={mode === 'letters'} onclick={() => setMode('letters')}>
				Буквы <span>32</span>
			</button>
			<button type="button" aria-pressed={mode === 'digits'} onclick={() => setMode('digits')}>
				Цифры <span>10</span>
			</button>
		</div>
		<div class="segmented" role="group" aria-label="Направление преобразования">
			<button type="button" aria-pressed={direction === 'encrypt'} onclick={() => setDirection('encrypt')}>
				Зашифровать
			</button>
			<button type="button" aria-pressed={direction === 'decrypt'} onclick={() => setDirection('decrypt')}>
				Расшифровать
			</button>
		</div>
	</div>

	<div class="io-grid">
		<div class="io-panel input-panel">
			<label class="panel-label" for="caesar-input">
				{direction === 'encrypt' ? 'Открытый текст' : 'Шифротекст'}
			</label>
			<input
				id="caesar-input"
				class="io-input {mode === 'digits' ? 'digits' : ''}"
				bind:value={input}
				type="text"
				maxlength={mode === 'digits' ? 16 : 32}
				inputmode={mode === 'digits' ? 'numeric' : 'text'}
				placeholder={mode === 'digits' ? 'Введите цифры' : 'Введите текст'}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				aria-describedby="caesar-hint"
			/>
		</div>

		<div class="io-arrow" aria-hidden="true">
			<Icon name="arrow-right" size={16} />
		</div>

		<div class="io-panel output-panel">
			<span class="panel-label">{direction === 'encrypt' ? 'Шифротекст' : 'Открытый текст'}</span>
			<output class="io-output {mode === 'digits' ? 'digits' : ''}" aria-live="polite" aria-atomic="true">
				{output || '—'}
			</output>
		</div>
	</div>

	<div class="key-row">
		<label class="key-title" for="caesar-key">Ключ <em>k</em></label>
		<button class="key-step" type="button" aria-label="Уменьшить ключ" onclick={() => changeKey(-1)}>−</button>
		<div class="range-wrap">
			<input
				id="caesar-key"
				type="range"
				min="0"
				max={maxKey}
				step="1"
				value={key}
				oninput={(event) => (key = Number(event.currentTarget.value))}
			/>
			<div class="range-ends" aria-hidden="true"><span>0</span><span>{maxKey}</span></div>
		</div>
		<button class="key-step" type="button" aria-label="Увеличить ключ" onclick={() => changeKey(1)}>+</button>
		<output class="key-badge" aria-label={`Ключ: ${key}`}>{key}</output>
	</div>

	<div class="lab-footer">
		<code class="formula">{formula}</code>
		<p class="hint" id="caesar-hint">{hint}</p>
	</div>

	<details class="brute">
		<summary>
			Перебрать все ключи
			<span class="brute-count">{candidates.length}</span>
		</summary>
		<p class="brute-intro">
			Перебор проверяет каждый возможный ключ. Нажмите на вариант, чтобы подставить его ключ и
			посмотреть результат на шифротексте.
		</p>
		<div class="candidate-grid">
			{#each candidates as candidate (candidate.k)}
				<button
					type="button"
					class="candidate {candidate.k === key ? 'selected' : ''}"
					aria-pressed={direction === 'decrypt' && candidate.k === key}
					onclick={() => chooseCandidate(candidate.k)}
				>
					<span class="cand-key">k = {candidate.k}</span>
					<span class="cand-text">{candidate.text || '—'}</span>
				</button>
			{/each}
		</div>
	</details>
</section>

<style>
	.lab {
		margin: 2.35rem 0 2.6rem;
		padding: 1.4rem 1.5rem 1.35rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 1rem;
		box-shadow: var(--shadow-sm);
	}

	.lab-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.95rem;
	}

	.lab-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin-bottom: 0.24rem;
		font-family: var(--font-ui);
		font-size: 0.61rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.lab-eyebrow::before {
		width: 0.4rem;
		height: 0.4rem;
		content: '';
		background: var(--accent);
		border-radius: 50%;
	}

	.lab-title {
		font-family: var(--font-display);
		font-size: 1.36rem;
		font-weight: 600;
		line-height: 1.25;
		letter-spacing: -0.008em;
		color: var(--ink);
	}

	.reset {
		flex-shrink: 0;
		padding: 0.25rem 0.2rem;
		font-family: var(--font-ui);
		font-size: 0.71rem;
		font-weight: 600;
		color: var(--muted);
		background: transparent;
		border: 0;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		transition: color 0.15s ease;
	}

	.reset:hover {
		color: var(--accent-strong);
	}

	.lab-controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.9rem;
	}

	.segmented {
		display: inline-flex;
		gap: 0.12rem;
		max-width: 100%;
		padding: 0.18rem;
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.62rem;
	}

	.segmented button {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.36rem 0.62rem;
		font-family: var(--font-ui);
		font-size: 0.75rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--muted);
		background: transparent;
		border: 0;
		border-radius: 0.46rem;
		transition:
			background-color 0.15s ease,
			color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.segmented button:hover {
		color: var(--ink);
	}

	.segmented button[aria-pressed='true'] {
		font-weight: 700;
		color: var(--accent-strong);
		background: var(--surface);
		box-shadow: 0 1px 2px rgba(45, 37, 30, 0.08);
	}

	.segmented button span {
		padding: 0.01rem 0.32rem;
		font-size: 0.6rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
		background: var(--surface-strong);
		border-radius: 99px;
	}

	.io-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: stretch;
		gap: 0.5rem;
	}

	.io-panel {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
		padding: 0.68rem 0.82rem 0.72rem;
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.66rem;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.io-panel:focus-within {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}

	.output-panel {
		background: var(--accent-soft);
		border-color: color-mix(in srgb, var(--accent) 32%, var(--line-soft));
	}

	.panel-label {
		font-family: var(--font-ui);
		font-size: 0.6rem;
		font-weight: 700;
		line-height: 1.3;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.output-panel .panel-label {
		color: var(--accent-strong);
		opacity: 0.9;
	}

	.io-input,
	.io-output {
		display: block;
		width: 100%;
		min-height: 1.75rem;
		font-family: var(--font-ui);
		font-size: 1.03rem;
		font-weight: 650;
		line-height: 1.55;
		letter-spacing: 0.035em;
		color: var(--ink);
	}

	.io-input {
		padding: 0;
		background: transparent;
		border: 0;
		outline: none;
	}

	.io-input::placeholder {
		font-weight: 500;
		color: var(--muted);
		opacity: 0.8;
	}

	.io-output {
		font-weight: 700;
		color: var(--accent-strong);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.io-input.digits,
	.io-output.digits {
		font-family: var(--font-mono);
		font-size: 0.99rem;
		letter-spacing: 0.04em;
	}

	.io-arrow {
		display: grid;
		place-items: center;
		align-self: center;
		width: 1.65rem;
		height: 1.65rem;
		color: var(--accent);
		background: var(--surface);
		border: 1px solid var(--line-soft);
		border-radius: 50%;
	}

	.key-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.95rem;
	}

	.key-title {
		display: inline-flex;
		align-items: baseline;
		gap: 0.28rem;
		min-width: 3.3rem;
		font-family: var(--font-ui);
		font-size: 0.74rem;
		font-weight: 650;
		color: var(--ink);
	}

	.key-title em {
		font-family: var(--font-display);
		font-size: 1.03rem;
		font-style: italic;
		color: var(--accent-strong);
	}

	.key-step {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: 1.95rem;
		height: 1.95rem;
		padding: 0;
		font-family: var(--font-ui);
		font-size: 1rem;
		font-weight: 600;
		line-height: 1;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 50%;
		transition:
			color 0.15s ease,
			background-color 0.15s ease,
			border-color 0.15s ease;
	}

	.key-step:hover {
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-color: var(--accent);
	}

	.range-wrap {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.02rem;
		min-width: 7rem;
	}

	.range-wrap input[type='range'] {
		width: 100%;
		height: 1.35rem;
		margin: 0;
		accent-color: var(--accent);
		cursor: pointer;
	}

	.range-ends {
		display: flex;
		justify-content: space-between;
		padding: 0 0.12rem;
		font-family: var(--font-ui);
		font-size: 0.58rem;
		font-weight: 600;
		line-height: 1;
		color: var(--muted);
	}

	.key-badge {
		display: inline-grid;
		place-items: center;
		min-width: 2.5rem;
		padding: 0.26rem 0.42rem;
		font-family: var(--font-display);
		font-size: 1.2rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1.2;
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-radius: 0.5rem;
	}

	.lab-footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem 0.8rem;
		margin-top: 0.9rem;
		padding-top: 0.8rem;
		border-top: 1px dashed var(--line);
	}

	.formula {
		padding: 0.22rem 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		white-space: nowrap;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.4rem;
	}

	.hint {
		flex: 1;
		min-width: 12rem;
		margin: 0;
		font-family: var(--font-ui);
		font-size: 0.69rem;
		font-weight: 500;
		line-height: 1.55;
		color: var(--muted);
	}

	.brute {
		margin-top: 0.8rem;
		padding-top: 0.72rem;
		border-top: 1px solid var(--line-soft);
	}

	.brute summary {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: fit-content;
		font-family: var(--font-ui);
		font-size: 0.77rem;
		font-weight: 700;
		color: var(--accent-strong);
		list-style: none;
		cursor: pointer;
	}

	.brute summary::-webkit-details-marker {
		display: none;
	}

	.brute summary::before {
		display: grid;
		place-items: center;
		width: 1.15rem;
		height: 1.15rem;
		font-size: 0.84rem;
		font-weight: 700;
		line-height: 1;
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-radius: 50%;
		content: '+';
	}

	.brute[open] summary::before {
		content: '−';
	}

	.brute-count {
		padding: 0.04rem 0.38rem;
		font-size: 0.61rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 99px;
	}

	.brute-intro {
		margin: 0.65rem 0 0.6rem;
		font-family: var(--font-ui);
		font-size: 0.69rem;
		font-weight: 500;
		line-height: 1.58;
		color: var(--muted);
	}

	.candidate-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(11.5rem, 100%), 1fr));
		gap: 0.3rem;
		max-height: 13.5rem;
		padding-right: 0.15rem;
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--line) transparent;
	}

	.candidate {
		display: flex;
		align-items: baseline;
		gap: 0.45rem;
		width: 100%;
		padding: 0.35rem 0.5rem;
		font-family: var(--font-ui);
		font-size: 0.74rem;
		font-weight: 600;
		line-height: 1.4;
		text-align: left;
		color: var(--ink-soft);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.44rem;
		transition:
			background-color 0.14s ease,
			border-color 0.14s ease,
			color 0.14s ease;
	}

	.candidate:hover {
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-color: var(--accent);
	}

	.candidate.selected {
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-color: var(--accent);
	}

	.cand-key {
		flex-shrink: 0;
		min-width: 2rem;
		font-size: 0.64rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}

	.candidate.selected .cand-key {
		color: var(--accent-strong);
	}

	.cand-text {
		min-width: 0;
		letter-spacing: 0.025em;
		overflow-wrap: anywhere;
	}

	@media (max-width: 560px) {
		.lab {
			margin-top: 1.9rem;
			padding: 1.1rem 1rem 1.05rem;
		}

		.lab-title {
			font-size: 1.22rem;
		}

		.lab-controls {
			align-items: flex-start;
			flex-direction: column;
		}

		.io-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.io-arrow {
			justify-self: center;
			width: 1.55rem;
			height: 1.55rem;
			margin: -0.1rem 0;
			transform: rotate(90deg);
		}

		.key-title {
			min-width: auto;
		}

		.range-wrap {
			order: 5;
			flex-basis: 100%;
		}
	}
</style>
