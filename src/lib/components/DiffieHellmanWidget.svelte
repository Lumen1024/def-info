<script lang="ts">
	import { DEMO_PRIMES, modPow, primitiveRoots } from '#lib/dh';

	let p = $state(23);
	let g = $state(5);
	let aliceSecret = $state(7);
	let bobSecret = $state(13);

	const roots = $derived(primitiveRoots(p));
	const alicePublic = $derived(modPow(g, aliceSecret, p));
	const bobPublic = $derived(modPow(g, bobSecret, p));
	const aliceShared = $derived(modPow(bobPublic, aliceSecret, p));
	const bobShared = $derived(modPow(alicePublic, bobSecret, p));
	const shared = $derived(aliceShared === bobShared);

	function resetExample() {
		p = 23;
		g = 5;
		aliceSecret = 7;
		bobSecret = 13;
	}

	function setPrime(next: number) {
		p = next;
		const nextRoots = primitiveRoots(next);
		if (nextRoots.length > 0) g = nextRoots[0];
		aliceSecret = Math.min(Math.max(aliceSecret, 2), next - 1);
		bobSecret = Math.min(Math.max(bobSecret, 2), next - 1);
	}

	function stepSecret(who: 'alice' | 'bob', delta: number) {
		const max = p - 1;
		if (who === 'alice') {
			aliceSecret = Math.min(max, Math.max(2, aliceSecret + delta));
		} else {
			bobSecret = Math.min(max, Math.max(2, bobSecret + delta));
		}
	}
</script>

<section class="lab" aria-labelledby="dh-lab-title">
	<header class="lab-head">
		<div>
			<p class="lab-eyebrow">Интерактивная модель</p>
			<h3 class="lab-title" id="dh-lab-title">Соберите общий секрет вдвоём</h3>
		</div>
		<button class="reset" type="button" onclick={resetExample}>Сбросить</button>
	</header>

	<p class="lab-lead">
		Алиса и Боб выбирают секретные числа и обмениваются только открытыми ключами. Общий ключ
		каждый вычисляет независимо — по открытому каналу он не передаётся.
	</p>

	<div class="params" role="group" aria-label="Общие открытые параметры">
		<span class="params-caption">Открытые параметры</span>
		<label class="param" for="dh-p">
			p
			<select id="dh-p" value={p} onchange={(event) => setPrime(Number(event.currentTarget.value))}>
				{#each DEMO_PRIMES as prime (prime)}
					<option value={prime}>{prime}</option>
				{/each}
			</select>
		</label>
		<label class="param" for="dh-g">
			g
			<select id="dh-g" value={g} onchange={(event) => (g = Number(event.currentTarget.value))}>
				{#each roots as root (root)}
					<option value={root}>{root}</option>
				{/each}
			</select>
		</label>
		<span class="params-note">p — простое, g — первообразный корень</span>
	</div>

	<div class="parties">
		<article class="party party-a" aria-labelledby="dh-alice-name">
			<header class="party-head">
				<span class="avatar" aria-hidden="true">А</span>
				<div>
					<h4 class="party-name" id="dh-alice-name">Алиса</h4>
					<p class="party-role">выбирает секретное число</p>
				</div>
			</header>

			<div class="secret">
				<div class="secret-head">
					<label class="secret-label" for="dh-alice-secret">
						Секретный ключ <span class="math">X<sub>A</sub></span>
					</label>
					<output class="secret-value" aria-label="Секретное число Алисы">{aliceSecret}</output>
				</div>
				<div class="secret-slider">
					<button
						class="step"
						type="button"
						aria-label="Уменьшить секретное число Алисы"
						disabled={aliceSecret <= 2}
						onclick={() => stepSecret('alice', -1)}>−</button
					>
					<input
						id="dh-alice-secret"
						type="range"
						min="2"
						max={p - 1}
						step="1"
						value={aliceSecret}
						aria-valuetext={`${aliceSecret}: секретное число Алисы`}
						oninput={(event) => (aliceSecret = Number(event.currentTarget.value))}
					/>
					<button
						class="step"
						type="button"
						aria-label="Увеличить секретное число Алисы"
						disabled={aliceSecret >= p - 1}
						onclick={() => stepSecret('alice', 1)}>+</button
					>
				</div>
				<p class="range-note">случайное число от 2 до {p - 1}</p>
			</div>

			<div class="public">
				<div class="public-copy">
					<span class="public-label">Открытый ключ</span>
					<code class="public-formula"
						>Y<sub>A</sub> = g<sup>X<sub>A</sub></sup> mod p = {g}<sup>{aliceSecret}</sup> mod {p}</code
					>
				</div>
				<output class="public-value" aria-label="Открытый ключ Алисы">{alicePublic}</output>
			</div>
		</article>

		<article class="party party-b" aria-labelledby="dh-bob-name">
			<header class="party-head">
				<span class="avatar" aria-hidden="true">Б</span>
				<div>
					<h4 class="party-name" id="dh-bob-name">Боб</h4>
					<p class="party-role">выбирает секретное число</p>
				</div>
			</header>

			<div class="secret">
				<div class="secret-head">
					<label class="secret-label" for="dh-bob-secret">
						Секретный ключ <span class="math">X<sub>B</sub></span>
					</label>
					<output class="secret-value" aria-label="Секретное число Боба">{bobSecret}</output>
				</div>
				<div class="secret-slider">
					<button
						class="step"
						type="button"
						aria-label="Уменьшить секретное число Боба"
						disabled={bobSecret <= 2}
						onclick={() => stepSecret('bob', -1)}>−</button
					>
					<input
						id="dh-bob-secret"
						type="range"
						min="2"
						max={p - 1}
						step="1"
						value={bobSecret}
						aria-valuetext={`${bobSecret}: секретное число Боба`}
						oninput={(event) => (bobSecret = Number(event.currentTarget.value))}
					/>
					<button
						class="step"
						type="button"
						aria-label="Увеличить секретное число Боба"
						disabled={bobSecret >= p - 1}
						onclick={() => stepSecret('bob', 1)}>+</button
					>
				</div>
				<p class="range-note">случайное число от 2 до {p - 1}</p>
			</div>

			<div class="public">
				<div class="public-copy">
					<span class="public-label">Открытый ключ</span>
					<code class="public-formula"
						>Y<sub>B</sub> = g<sup>X<sub>B</sub></sup> mod p = {g}<sup>{bobSecret}</sup> mod {p}</code
					>
				</div>
				<output class="public-value" aria-label="Открытый ключ Боба">{bobPublic}</output>
			</div>
		</article>
	</div>

	<div class="channel" aria-hidden="true">
		<span class="channel-line"></span>
		<span class="channel-label">Обмен по открытому каналу</span>
		<span class="channel-line"></span>
	</div>

	<div class="compute-grid">
		<div class="compute-card party-a">
			<div class="compute-head">
				<span class="avatar avatar-sm" aria-hidden="true">А</span>
				<span class="compute-who">Алиса вычисляет</span>
			</div>
			<code class="compute-formula"
				>Z = Y<sub>B</sub><sup>X<sub>A</sub></sup> mod p = {bobPublic}<sup>{aliceSecret}</sup> mod {p}</code
			>
			<output class="compute-value" aria-label="Результат Алисы">{aliceShared}</output>
		</div>

		<div class="compute-card party-b">
			<div class="compute-head">
				<span class="avatar avatar-sm" aria-hidden="true">Б</span>
				<span class="compute-who">Боб вычисляет</span>
			</div>
			<code class="compute-formula"
				>Z = Y<sub>A</sub><sup>X<sub>B</sub></sup> mod p = {alicePublic}<sup>{bobSecret}</sup> mod {p}</code
			>
			<output class="compute-value" aria-label="Результат Боба">{bobShared}</output>
		</div>
	</div>

	<div class="shared" role="group" aria-label="Общий секретный ключ">
		<div class="shared-copy">
			<span class="shared-caption">Общий секретный ключ</span>
			<span class="shared-equation">
				Z = <strong>{aliceShared}</strong> = <strong>{bobShared}</strong>
			</span>
		</div>
		{#if shared}
			<span class="shared-status">
				<span class="shared-mark" aria-hidden="true">✓</span>
				совпадает
			</span>
		{:else}
			<span class="shared-status">не совпадает</span>
		{/if}
	</div>

	<div class="lab-footer">
		<p class="insight">
			<strong>Почему совпадает:</strong>
			<code
				>(g<sup>X<sub>B</sub></sup>)<sup>X<sub>A</sub></sup> ≡ g<sup>X<sub>A</sub>X<sub>B</sub></sup> ≡
				(g<sup>X<sub>A</sub></sup>)<sup>X<sub>B</sub></sup> (mod p)</code
			>. Открытые ключи видны всем, а секретные числа остаются у своих владельцев.
		</p>
		<p class="caution">
			<strong>Только демонстрация.</strong> p здесь намеренно маленькое, чтобы степень можно было
			проверить вручную. В реальных системах p выбирают размером в сотни и тысячи бит.
		</p>
	</div>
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
		margin-bottom: 0.65rem;
	}

	.lab-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0 0 0.24rem;
		font-family: var(--font-ui);
		font-size: 0.61rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		line-height: 1.4;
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

	.lab-lead {
		max-width: 46rem;
		margin: 0 0 1rem;
		font-family: var(--font-ui);
		font-size: 0.79rem;
		font-weight: 500;
		line-height: 1.62;
		color: var(--ink-soft);
	}

	.params {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.7rem;
		margin-bottom: 0.8rem;
		padding: 0.62rem 0.75rem;
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.7rem;
	}

	.params-caption {
		margin-right: 0.1rem;
		font-family: var(--font-ui);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.11em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--muted);
	}

	.param {
		display: inline-flex;
		align-items: center;
		gap: 0.36rem;
		font-family: var(--font-display);
		font-size: 1rem;
		font-style: italic;
		font-weight: 600;
		color: var(--ink);
	}

	.param select {
		padding: 0.24rem 0.42rem;
		font-family: var(--font-mono);
		font-size: 0.79rem;
		font-style: normal;
		font-weight: 600;
		line-height: 1.4;
		color: var(--accent-strong);
		background-color: var(--surface);
		border: 1px solid var(--line);
		border-radius: 0.45rem;
		cursor: pointer;
		transition: border-color 0.15s ease;
	}

	.param select:hover {
		border-color: var(--accent);
	}

	.params-note {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin-left: auto;
		font-family: var(--font-ui);
		font-size: 0.62rem;
		font-weight: 500;
		line-height: 1.5;
		color: var(--muted);
	}

	.params-note::before {
		width: 0.32rem;
		height: 0.32rem;
		flex-shrink: 0;
		content: '';
		background: var(--olive);
		border-radius: 50%;
	}

	.parties,
	.compute-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.7rem;
	}

	.party-a {
		--party-ink: var(--accent-strong);
		--party-soft: var(--accent-soft);
		--party-accent: var(--accent);
	}

	.party-b {
		--party-ink: var(--olive);
		--party-soft: var(--olive-soft);
		--party-accent: var(--olive);
	}

	.party {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		padding: 0.9rem 0.92rem 0.92rem;
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.82rem;
	}

	.party-head {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.avatar {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: 2.15rem;
		height: 2.15rem;
		font-family: var(--font-display);
		font-size: 1.08rem;
		font-style: italic;
		font-weight: 600;
		line-height: 1;
		color: var(--party-ink);
		background: var(--party-soft);
		border-radius: 50%;
	}

	.avatar-sm {
		width: 1.55rem;
		height: 1.55rem;
		font-size: 0.82rem;
	}

	.party-name {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.2rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.005em;
		color: var(--ink);
	}

	.party-role {
		margin: 0.12rem 0 0;
		font-family: var(--font-ui);
		font-size: 0.64rem;
		font-weight: 500;
		line-height: 1.4;
		color: var(--muted);
	}

	.secret {
		min-width: 0;
	}

	.secret-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		margin-bottom: 0.32rem;
	}

	.secret-label {
		font-family: var(--font-ui);
		font-size: 0.72rem;
		font-weight: 650;
		line-height: 1.5;
		color: var(--ink);
	}

	.math {
		margin-left: 0.1rem;
		font-family: var(--font-display);
		font-size: 0.98rem;
		font-style: italic;
		font-weight: 600;
	}

	.secret-value {
		display: inline-grid;
		place-items: center;
		min-width: 2.15rem;
		padding: 0.16rem 0.42rem;
		font-family: var(--font-display);
		font-size: 1.06rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1.25;
		color: var(--party-ink);
		background: var(--party-soft);
		border-radius: 0.46rem;
	}

	.secret-slider {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.step {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: 1.8rem;
		height: 1.8rem;
		padding: 0;
		font-family: var(--font-ui);
		font-size: 0.95rem;
		font-weight: 600;
		line-height: 1;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 50%;
		transition:
			color 0.15s ease,
			background-color 0.15s ease,
			border-color 0.15s ease;
	}

	.step:hover:not(:disabled) {
		color: var(--party-ink);
		background: var(--party-soft);
		border-color: var(--party-accent);
	}

	.step:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}

	.secret-slider input[type='range'] {
		flex: 1;
		min-width: 0;
		height: 1.35rem;
		margin: 0;
		accent-color: var(--party-accent);
		cursor: pointer;
	}

	.range-note {
		margin: 0.18rem 0 0;
		font-family: var(--font-ui);
		font-size: 0.61rem;
		font-weight: 500;
		line-height: 1.4;
		color: var(--muted);
	}

	.public {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.55rem;
		margin-top: auto;
		padding-top: 0.68rem;
		border-top: 1px dashed var(--line);
	}

	.public-copy {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
	}

	.public-label {
		font-family: var(--font-ui);
		font-size: 0.59rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.4;
		text-transform: uppercase;
		color: var(--muted);
	}

	.public-formula,
	.compute-formula {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.67rem;
		font-weight: 500;
		line-height: 1.6;
		color: var(--ink-soft);
		white-space: normal;
		overflow-wrap: anywhere;
	}

	sub,
	sup {
		font-size: 0.72em;
		line-height: 0;
	}

	.public-value {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		min-width: 3.05rem;
		padding: 0.32rem 0.5rem;
		font-family: var(--font-display);
		font-size: 1.62rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1.05;
		color: var(--party-ink);
		background: var(--party-soft);
		border-radius: 0.55rem;
	}

	.channel {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin: 0.78rem 0 0.65rem;
	}

	.channel-line {
		flex: 1;
		height: 0;
		border-top: 1px dashed var(--line);
	}

	.channel-label {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		font-family: var(--font-ui);
		font-size: 0.59rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--muted);
		white-space: nowrap;
	}

	.channel-label::before {
		width: 0.34rem;
		height: 0.34rem;
		flex-shrink: 0;
		content: '';
		background: var(--olive);
		border-radius: 50%;
	}

	.compute-card {
		display: flex;
		flex-direction: column;
		gap: 0.32rem;
		min-width: 0;
		padding: 0.78rem 0.88rem 0.82rem;
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-left: 3px solid var(--party-accent);
		border-radius: 0.72rem;
	}

	.compute-head {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.compute-who {
		font-family: var(--font-ui);
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.07em;
		line-height: 1.4;
		text-transform: uppercase;
		color: var(--party-ink);
	}

	.compute-formula {
		font-size: 0.69rem;
		line-height: 1.7;
	}

	.compute-value {
		display: inline-flex;
		align-self: flex-start;
		margin-top: 0.08rem;
		padding: 0.16rem 0.6rem;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1.15;
		color: var(--party-ink);
		background: var(--party-soft);
		border-radius: 0.5rem;
	}

	.shared {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.55rem 0.9rem;
		margin-top: 0.75rem;
		padding: 0.78rem 0.9rem;
		background: var(--accent-soft);
		border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line-soft));
		border-radius: 0.75rem;
	}

	.shared-copy {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
	}

	.shared-caption {
		font-family: var(--font-ui);
		font-size: 0.59rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.4;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.shared-equation {
		font-family: var(--font-display);
		font-size: 1.32rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1.35;
		color: var(--ink);
	}

	.shared-equation strong {
		font-size: 1.6rem;
		font-weight: 650;
		color: var(--accent-strong);
	}

	.shared-status {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		font-family: var(--font-ui);
		font-size: 0.67rem;
		font-weight: 700;
		line-height: 1.4;
		color: var(--accent-strong);
		white-space: nowrap;
	}

	.shared-mark {
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		font-family: var(--font-ui);
		font-size: 0.7rem;
		font-weight: 800;
		line-height: 1;
		color: var(--surface);
		background: var(--olive);
		border-radius: 50%;
	}

	.lab-footer {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-top: 0.8rem;
		padding-top: 0.75rem;
		border-top: 1px dashed var(--line);
	}

	.insight,
	.caution {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 0.69rem;
		font-weight: 500;
		line-height: 1.62;
		color: var(--muted);
	}

	.insight strong,
	.caution strong {
		font-weight: 700;
		color: var(--ink-soft);
	}

	.insight code {
		padding: 0.07rem 0.3rem;
		font-family: var(--font-mono);
		font-size: 0.68rem;
		font-weight: 500;
		line-height: 1.7;
		color: var(--ink-soft);
		background: var(--bg);
		border: 1px solid var(--line-soft);
		border-radius: 0.35rem;
		white-space: normal;
		overflow-wrap: anywhere;
	}

	.caution {
		display: flex;
		align-items: flex-start;
		gap: 0.45rem;
	}

	.caution::before {
		display: inline-grid;
		place-items: center;
		flex-shrink: 0;
		width: 1rem;
		height: 1rem;
		margin-top: 0.2rem;
		font-family: var(--font-ui);
		font-size: 0.65rem;
		font-weight: 800;
		line-height: 1;
		color: var(--accent-strong);
		background: var(--accent-soft);
		border-radius: 50%;
		content: '!';
	}

	@media (max-width: 640px) {
		.lab {
			margin-top: 1.9rem;
			padding: 1.1rem 1rem 1.05rem;
		}

		.lab-title {
			font-size: 1.22rem;
		}

		.params {
			gap: 0.45rem 0.6rem;
			padding: 0.6rem 0.65rem;
		}

		.params-note {
			flex-basis: 100%;
			margin-left: 0;
		}

		.parties,
		.compute-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.shared {
			padding: 0.72rem 0.78rem;
		}
	}
</style>
