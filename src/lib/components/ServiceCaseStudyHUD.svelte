<script>
	import { onMount, onDestroy } from 'svelte';
	import { getCaseStudy } from '$lib/data/caseStudies.js';

	let { projectId } = $props();
	let cs = $derived(getCaseStudy(projectId));

	let sectionRef = $state(null);
	let inView = $state(false);
	let reducedMotion = $state(false);

	// 1. Brand Identity: variable font axis playground + circular ink tokens
	const BRAND_SWATCHES = [
		{ id: 'accent', label: 'ACCENT', bg: 'var(--service-accent)', fg: 'var(--service-on-accent)' },
		{ id: 'ink', label: 'OBSIDIAN', bg: '#111113', fg: '#FFFAF4' },
		{ id: 'paper', label: 'PAPER', bg: '#F4F2EC', fg: '#111113' },
		{ id: 'cobalt', label: 'COBALT', bg: '#3B5BDB', fg: '#FFFAF4' }
	];
	let activeSwatchIdx = $state(0);
	let brandWght = $state(750);
	let brandWdth = $state(92);

	function handleBrandMove(e) {
		const rect = e.currentTarget.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
		brandWght = Math.round(200 + nx * 600);
		brandWdth = Math.round(75 + (1 - ny) * 25);
	}

	// 2. Digital Experiences: Interactive Bezier signal curve + milestone nodes
	const DIGITAL_BARS = [
		{ label: 'Q1', val: '$8.2M', x: 35, y: 92 },
		{ label: 'Q2', val: '$10.4M', x: 118, y: 72 },
		{ label: 'Q3', val: '$11.9M', x: 202, y: 58 },
		{ label: 'Q4', val: '$13.4M', x: 284, y: 36 },
		{ label: 'NOW', val: '$14.8M', x: 365, y: 18 }
	];
	let hoveredBarIdx = $state(4);
	let deployedLive = $state(true);

	// 3. Social Media: interactive floating orb index
	let activeOrbIdx = $state(0);

	// 4. Video Editing: Live NLE Timeline playhead + jog-wheel scrub
	let playheadPct = $state(28);
	let isJogScrubbing = $state(false);
	let nleTimer = null;

	let nleTimecode = $derived.by(() => {
		const totalFrames = Math.round((playheadPct / 100) * 1800); // 30s @ 60fps
		const secs = Math.floor(totalFrames / 60);
		const frames = totalFrames % 60;
		return `00:01:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
	});

	let activeNleClip = $derived(playheadPct < 36 ? 0 : playheadPct < 72 ? 1 : 2);

	// 5. Graphics & Print: CMYK registration split toggle
	let cmykSplit = $state(false);

	// 6. 3D Models: Interactive X/Y/Z axis gimbal + Wireframe/Shaded toggle
	let gimbalX = $state(18);
	let gimbalY = $state(-24);
	let gimbalZ = $state(12);
	let meshMode = $state('wireframe'); // 'wireframe' | 'shaded'

	function handleViewportMove(e) {
		const rect = e.currentTarget.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
		const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
		gimbalY = Math.round(nx * 45);
		gimbalX = Math.round(-ny * 35);
		gimbalZ = Math.round((nx + ny) * 18);
	}

	// 7. Packaging: Interactive panel highlight ('front' | 'flap' | 'tuck')
	let activeCadPanel = $state('front');

	onMount(() => {
		reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					inView = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.12 }
		);

		if (sectionRef) observer.observe(sectionRef);

		// Continuous subtle playhead motion for Video Editing NLE when in view
		nleTimer = setInterval(() => {
			if (!inView || reducedMotion || isJogScrubbing || cs?.type !== 'video') return;
			playheadPct = playheadPct >= 98 ? 4 : +(playheadPct + 0.8).toFixed(1);
		}, 90);

		return () => {
			observer.disconnect();
			if (nleTimer) clearInterval(nleTimer);
		};
	});

	onDestroy(() => {
		if (nleTimer) clearInterval(nleTimer);
	});
</script>

{#if cs}
	<section
		bind:this={sectionRef}
		class="cs-section"
		class:is-in-view={inView}
		aria-label="Featured Case Study"
	>
		<div class="cs-container">
			<div class="cs-arch-frame">
				<!-- Left 5 Columns: Ultra-tight Editorial Cell -->
				<div class="cs-left-cell">
					<div class="cs-meta-row">
						<span class="cs-index-tag">{cs.client}</span>
					</div>

					<h3 class="cs-kinetic-title" aria-label={cs.title}>
						{#each cs.title.split(' ') as word, wi}
							<span class="cs-word" style="--wi: {wi};">
								{#each word.split('') as ch, ci}
									<span class="cs-char" style="--ci: {wi * 4 + ci};">{ch}</span>
								{/each}
							</span>{#if wi < cs.title.split(' ').length - 1}{' '}{/if}
						{/each}
					</h3>

					<div class="cs-impact-block">
						<div class="cs-impact-val">{cs.metricValue}</div>
						<div class="cs-impact-sub">{cs.metricSub}</div>
					</div>
				</div>

				<!-- Right 7 Columns: Living Domain-Accurate Neobrutalist Infographic -->
				<div class="cs-right-cell">
					{#if cs.type === 'video'}
						<!-- 1. VIDEO EDITING: Live NLE Timeline & Jog-Wheel -->
						<div class="nb-hud">
							<div class="nb-hud-bar">
								<span class="nb-mono">NLE TIMELINE</span>
								<span class="nb-mono-accent">{nleTimecode}</span>
							</div>

							<div class="nle-stage">
								<div class="nle-tracks-wrap">
									<!-- Animated Vertical Playhead -->
									<div
										class="nle-playhead"
										style="left: {playheadPct}%;"
										aria-hidden="true"
									>
										<div class="playhead-cap"></div>
									</div>

									<!-- Razor Cut Split Markers -->
									<div class="nle-split" class:is-hit={Math.abs(playheadPct - 36) < 3} style="left: 36%;" aria-hidden="true"></div>
									<div class="nle-split" class:is-hit={Math.abs(playheadPct - 72) < 3} style="left: 72%;" aria-hidden="true"></div>

									<div class="nle-row">
										<span class="track-id">V1</span>
										<div class="track-lane">
											<div class="clip-seg clip-36 {activeNleClip === 0 ? 'is-hot' : ''}">A-CAM</div>
											<div class="clip-seg clip-36 {activeNleClip === 1 ? 'is-hot' : ''}">B-ROLL</div>
											<div class="clip-seg clip-28 {activeNleClip === 2 ? 'is-hot' : ''}">OUTRO</div>
										</div>
									</div>

									<div class="nle-row">
										<span class="track-id">V2</span>
										<div class="track-lane">
											<div class="clip-seg clip-gap-18"></div>
											<div class="clip-seg clip-34 clip-alt {activeNleClip === 1 ? 'is-hot' : ''}">TITLES</div>
											<div class="clip-seg clip-28 clip-alt {activeNleClip === 2 ? 'is-hot' : ''}">GRADE</div>
										</div>
									</div>

									<div class="nle-row">
										<span class="track-id">A1</span>
										<div class="track-lane">
											<div class="clip-seg clip-100 clip-audio">FOLEY + SCORE</div>
										</div>
									</div>
								</div>

								<!-- Interactive Jog-Wheel / Scrub Control -->
								<div class="nle-jog-bar">
									<div class="jog-wheel" style="transform: rotate({playheadPct * 3.6}deg);" aria-hidden="true">
										<span class="jog-notch"></span>
									</div>
									<input
										id="nle-scrub"
										type="range"
										min="0"
										max="100"
										step="1"
										class="jog-slider"
										bind:value={playheadPct}
										onpointerdown={() => (isJogScrubbing = true)}
										onpointerup={() => (isJogScrubbing = false)}
										aria-label="Scrub timeline playhead"
									/>
									<span class="nb-mono">{Math.round(playheadPct)}%</span>
								</div>
							</div>
						</div>
					{:else if cs.type === 'brand'}
						<!-- 2. BRAND IDENTITY: Open-Canvas Variable Font Playground & Ink Tokens -->
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div class="nb-hud--open brand-open-stage" onpointermove={handleBrandMove}>
							<div class="open-meta-row">
								<span class="nb-mono">WGHT {brandWght} · WDTH {brandWdth}%</span>
								<div class="brand-dots-row">
									{#each BRAND_SWATCHES as sw, i}
										<button
											type="button"
											class="brand-ink-dot {activeSwatchIdx === i ? 'is-selected' : ''}"
											style="background: {sw.bg};"
											onclick={() => (activeSwatchIdx = i)}
											aria-label="Select {sw.label} ink"
											title={sw.label}
										></button>
									{/each}
								</div>
							</div>

							<div
								class="brand-kinetic-word"
								style="
									font-variation-settings: 'wght' {brandWght}, 'wdth' {brandWdth};
									color: {BRAND_SWATCHES[activeSwatchIdx].id === 'paper' ? 'var(--service-accent)' : BRAND_SWATCHES[activeSwatchIdx].bg === '#111113' ? 'inherit' : BRAND_SWATCHES[activeSwatchIdx].bg};
								"
							>
								KINETIC.
							</div>
						</div>
					{:else if cs.type === 'digital'}
						<!-- 3. DIGITAL EXPERIENCES: Open-Canvas Interactive Signal Curve -->
						<div class="nb-hud--open digital-open-stage">
							<div class="open-meta-row">
								<div class="digital-live-val">
									<span class="digital-big-num">{DIGITAL_BARS[hoveredBarIdx].val}</span>
									<span class="nb-mono">{DIGITAL_BARS[hoveredBarIdx].label}</span>
								</div>
								<button
									type="button"
									class="nb-pill-toggle {deployedLive ? 'is-live' : ''}"
									onclick={() => (deployedLive = !deployedLive)}
								>
									<span class="status-dot" aria-hidden="true"></span>
									{deployedLive ? 'LIVE ↗' : 'STAGED ↗'}
								</button>
							</div>

							<svg class="digital-curve-svg" viewBox="0 0 400 120" fill="none" aria-label="Revenue growth curve">
								<path
									class="digital-curve-area"
									d="M 35 92 C 75 92, 85 72, 118 72 C 155 72, 165 58, 202 58 C 242 58, 248 36, 284 36 C 322 36, 330 18, 365 18 L 365 112 L 35 112 Z"
								/>
								<path
									class="digital-curve-line {deployedLive ? 'is-flowing' : ''}"
									d="M 35 92 C 75 92, 85 72, 118 72 C 155 72, 165 58, 202 58 C 242 58, 248 36, 284 36 C 322 36, 330 18, 365 18"
								/>
								{#each DIGITAL_BARS as node, bi}
									<g
										class="curve-node {hoveredBarIdx === bi ? 'is-active' : ''}"
										role="button"
										tabindex="0"
										aria-label="{node.label}: {node.val}"
										onmouseenter={() => (hoveredBarIdx = bi)}
										onclick={() => (hoveredBarIdx = bi)}
										onkeydown={(e) => e.key === 'Enter' && (hoveredBarIdx = bi)}
									>
										<circle cx={node.x} cy={node.y} r="14" class="curve-hit" />
										<circle cx={node.x} cy={node.y} r={hoveredBarIdx === bi ? 6 : 4} class="curve-dot" />
										<text x={node.x} y="114" text-anchor="middle" class="curve-lbl">{node.label}</text>
									</g>
								{/each}
							</svg>
						</div>
					{:else if cs.type === 'social'}
						<!-- 4. SOCIAL MEDIA: Slanted Kinetic Ribbon & Floating Orbs -->
						<div class="nb-hud--open social-open-stage">
							<div class="nb-ticker-wrap social-ribbon" aria-hidden="true">
								<div class="nb-ticker-track">
									<span>+2.4M VIEWS • 18.4% ER • 42K FOLLOWERS • </span>
									<span>+2.4M VIEWS • 18.4% ER • 42K FOLLOWERS • </span>
									<span>+2.4M VIEWS • 18.4% ER • 42K FOLLOWERS • </span>
								</div>
							</div>

							<div class="social-orbs-row">
								{#each [
									{ val: '2.4M', label: 'VIEWS' },
									{ val: '18.4%', label: 'ENGAGEMENT' },
									{ val: '42K', label: 'FOLLOWERS' }
								] as orb, oi}
									<button
										type="button"
										class="social-orb {activeOrbIdx === oi ? 'is-hot' : ''}"
										style="--oi: {oi};"
										onmouseenter={() => (activeOrbIdx = oi)}
										onclick={() => (activeOrbIdx = oi)}
									>
										<span class="social-orb-val">{orb.val}</span>
										<span class="social-orb-lbl">{orb.label}</span>
									</button>
								{/each}
							</div>
						</div>
					{:else if cs.type === 'print'}
						<!-- 5. GRAPHICS & PRINT: CMYK Registration & Swiss Grid Proof -->
						<div class="nb-hud">
							<div class="nb-hud-bar">
								<span class="nb-mono">A1 · 300 DPI</span>
								<button
									type="button"
									class="nb-deploy-toggle {cmykSplit ? 'is-live' : ''}"
									onclick={() => (cmykSplit = !cmykSplit)}
								>
									{cmykSplit ? 'CMYK: ON' : 'CMYK: OFF'}
								</button>
							</div>

							<div
								class="print-proof-grid {cmykSplit ? 'is-split' : ''}"
								onmouseenter={() => (cmykSplit = true)}
								onmouseleave={() => (cmykSplit = false)}
								role="region"
								aria-label="CMYK Print Proof"
							>
								<!-- Crop marks -->
								<span class="crop-mark cm-tl" aria-hidden="true">⊕</span>
								<span class="crop-mark cm-tr" aria-hidden="true">⊕</span>
								<span class="crop-mark cm-bl" aria-hidden="true">⊕</span>
								<span class="crop-mark cm-br" aria-hidden="true">⊕</span>

								<div class="proof-poster proof-poster--accent">
									<div class="proof-word">MONO<br />WEEK</div>
								</div>

								<div class="proof-poster proof-poster--paper">
									<div class="proof-reg-badge">05</div>
								</div>
							</div>
						</div>
					{:else if cs.type === '3d'}
						<!-- 6. 3D MODELS: Open-Canvas Interactive Wireframe Viewport -->
						<div class="nb-hud--open">
							<div class="open-meta-row">
								<span class="nb-mono">X:{gimbalX}° Y:{gimbalY}° Z:{gimbalZ}°</span>
								<button
									type="button"
									class="nb-pill-toggle {meshMode === 'shaded' ? 'is-live' : ''}"
									onclick={() => (meshMode = meshMode === 'wireframe' ? 'shaded' : 'wireframe')}
								>
									{meshMode.toUpperCase()}
								</button>
							</div>

							<div
								class="cad-viewport-3d cad-viewport-open"
								onpointermove={handleViewportMove}
								role="region"
								aria-label="Interactive 3D Viewport"
							>
								<svg
									viewBox="0 0 120 120"
									class="cad-iso-svg {meshMode === 'shaded' ? 'is-shaded' : ''}"
									style="transform: rotateX({gimbalX * 0.45}deg) rotateY({gimbalY * 0.55}deg);"
									aria-hidden="true"
								>
									<polygon
										points="60,10 105,35 105,85 60,110 15,85 15,35"
										class="iso-outer"
									/>
									<line x1="60" y1="10" x2="60" y2="110" class="iso-edge" />
									<line x1="15" y1="35" x2="105" y2="85" class="iso-edge" />
									<line x1="105" y1="35" x2="15" y2="85" class="iso-edge" />
									<polygon points="60,26 90,43 90,77 60,94 30,77 30,43" class="iso-inner" />
								</svg>
							</div>
						</div>
					{:else}
						<!-- 7. PACKAGING: Open-Canvas Animated SVG Dieline -->
						<div class="nb-hud--open">
							<div class="open-meta-row">
								<span class="nb-mono">120 × 85MM · {activeCadPanel.toUpperCase()}</span>
							</div>

							<svg class="pkg-open-svg" viewBox="0 0 360 130" fill="none" aria-label="Interactive structural dieline">
								<g
									class="pkg-svg-panel {activeCadPanel === 'front' ? 'is-hot' : ''}"
									role="button"
									tabindex="0"
									onmouseenter={() => (activeCadPanel = 'front')}
									onclick={() => (activeCadPanel = 'front')}
									onkeydown={(e) => e.key === 'Enter' && (activeCadPanel = 'front')}
								>
									<rect x="12" y="16" width="136" height="98" class="pkg-march-line" stroke-width="1.5" stroke-dasharray="6 4" />
									<text x="80" y="70" text-anchor="middle" class="pkg-svg-label">VERVE FRONT</text>
								</g>
								<g
									class="pkg-svg-panel {activeCadPanel === 'flap' ? 'is-hot' : ''}"
									role="button"
									tabindex="0"
									onmouseenter={() => (activeCadPanel = 'flap')}
									onclick={() => (activeCadPanel = 'flap')}
									onkeydown={(e) => e.key === 'Enter' && (activeCadPanel = 'flap')}
								>
									<polygon points="154,16 238,26 238,104 154,114" class="pkg-march-line" stroke-width="1.5" stroke-dasharray="6 4" />
									<text x="196" y="69" text-anchor="middle" class="pkg-svg-label">SIDE FLAP</text>
								</g>
								<g
									class="pkg-svg-panel {activeCadPanel === 'tuck' ? 'is-hot' : ''}"
									role="button"
									tabindex="0"
									onmouseenter={() => (activeCadPanel = 'tuck')}
									onclick={() => (activeCadPanel = 'tuck')}
									onkeydown={(e) => e.key === 'Enter' && (activeCadPanel = 'tuck')}
								>
									<path d="M 244 26 L 336 26 L 348 40 L 348 90 L 336 104 L 244 104 Z" class="pkg-march-line" stroke-width="1.5" stroke-dasharray="6 4" />
									<text x="294" y="69" text-anchor="middle" class="pkg-svg-label">TUCK</text>
								</g>
							</svg>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</section>
{/if}

<style>
	.cs-section {
		width: 100%;
		padding: 3.5rem 2rem;
		background: var(--bg-light, #fffaf4);
		color: var(--text-dark, #1c1c1c);
		border-top: 1px solid var(--text-dark, #1c1c1c);
		transition:
			background-color 0.3s ease,
			color 0.3s ease;
	}

	:global(.dark) .cs-section {
		background: #141418;
		color: #fffaf4;
		border-top-color: rgba(255, 250, 244, 0.2);
	}

	.cs-container {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
	}

	/* Clean Open Grid (no heavy outer box) */
	.cs-arch-frame {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		align-items: center;
		gap: 2.5rem;
		border: none;
		border-radius: 0;
		background: transparent;
		opacity: 0;
		transform: translateY(16px);
		transition:
			opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
			transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.cs-section.is-in-view .cs-arch-frame {
		opacity: 1;
		transform: translateY(0);
	}

	:global(.dark) .cs-arch-frame {
		background: transparent;
	}

	.cs-left-cell {
		grid-column: span 5;
		padding: 0.5rem 0;
		border-right: none;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 1.35rem;
	}

	.cs-right-cell {
		grid-column: span 7;
		padding: 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	@media (max-width: 1024px) {
		.cs-arch-frame {
			gap: 1.75rem;
		}
		.cs-left-cell {
			grid-column: span 12;
			padding: 0;
		}
		.cs-right-cell {
			grid-column: span 12;
			padding: 0;
		}
	}

	.cs-index-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--service-ink);
		opacity: 0.78;
	}

	.cs-kinetic-title {
		margin: 0;
		font-family: var(--font-heading, 'Bricolage Grotesque', system-ui, sans-serif);
		font-size: clamp(1.75rem, 2.8vw, 2.45rem);
		font-weight: 800;
		line-height: 1.1;
		letter-spacing: -0.025em;
		text-transform: none;
	}

	.cs-char {
		display: inline-block;
		opacity: 0;
		transform: translateY(10px);
		transition:
			opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1),
			transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--ci, 0) * 18ms);
	}

	.cs-section.is-in-view .cs-char {
		opacity: 1;
		transform: translateY(0);
	}

	/* Clean Left-Accented Stat Readout */
	.cs-impact-block {
		padding: 0.25rem 0 0.25rem 1rem;
		background: transparent;
		color: inherit;
		border: none;
		border-left: 3px solid var(--service-accent);
		border-radius: 0;
		box-shadow: none;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		width: fit-content;
		max-width: 100%;
	}

	:global(.dark) .cs-impact-block {
		box-shadow: none;
	}

	.cs-impact-val {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.25rem;
		font-weight: 900;
		letter-spacing: -0.01em;
		line-height: 1.1;
	}

	.cs-impact-sub {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		opacity: 0.85;
	}

	/* Open-Canvas Container-Free HUDs */
	.nb-hud--open {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0.25rem 0;
	}

	.open-meta-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.nb-pill-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.35rem 0.8rem;
		border-radius: 999px;
		border: 1.5px solid currentColor;
		background: transparent;
		color: inherit;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		cursor: pointer;
		transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
	}

	.nb-pill-toggle.is-live {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border-color: var(--service-accent);
	}

	.status-dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: currentColor;
	}

	.brand-open-stage {
		cursor: crosshair;
		user-select: none;
	}

	.brand-dots-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.brand-ink-dot {
		width: 22px;
		height: 22px;
		border-radius: 999px;
		border: 2px solid rgba(128, 128, 128, 0.35);
		cursor: pointer;
		transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease;
	}

	.brand-ink-dot.is-selected {
		transform: scale(1.22);
		border-color: currentColor;
	}

	.brand-kinetic-word {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: clamp(2.8rem, 6.2vw, 4.6rem);
		line-height: 0.92;
		letter-spacing: -0.04em;
		padding: 0.5rem 0;
		transition: color 200ms ease;
	}

	.digital-live-val {
		display: flex;
		align-items: baseline;
		gap: 0.65rem;
	}

	.digital-curve-svg {
		width: 100%;
		height: 135px;
		overflow: visible;
	}

	.digital-curve-area {
		fill: var(--service-accent);
		opacity: 0.12;
	}

	.digital-curve-line {
		stroke: var(--service-accent);
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	.digital-curve-line.is-flowing {
		stroke-dasharray: 10 6;
		animation: flowCurve 1.4s linear infinite;
	}

	@keyframes flowCurve {
		to {
			stroke-dashoffset: -32;
		}
	}

	.curve-node {
		cursor: pointer;
		outline: none;
	}

	.curve-hit {
		fill: transparent;
	}

	.curve-dot {
		fill: var(--service-accent);
		stroke: var(--bg-light, #fffaf4);
		stroke-width: 2;
		transition: r 150ms ease;
	}

	:global(.dark) .curve-dot {
		stroke: #141418;
	}

	.curve-lbl {
		fill: currentColor;
		opacity: 0.55;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.08em;
	}

	.curve-node.is-active .curve-lbl {
		opacity: 1;
		fill: var(--service-accent);
	}

	.social-ribbon {
		transform: rotate(-1.5deg);
		border-top: none;
		border-bottom: none;
	}

	.social-orbs-row {
		display: flex;
		align-items: center;
		justify-content: space-around;
		gap: 0.85rem;
		padding: 0.75rem 0;
	}

	.social-orb {
		width: 96px;
		height: 96px;
		border-radius: 999px;
		border: 1.5px solid currentColor;
		background: transparent;
		color: inherit;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.15rem;
		cursor: pointer;
		animation: orbFloat 3.6s ease-in-out infinite;
		animation-delay: calc(var(--oi, 0) * 0.6s);
		transition:
			background-color 180ms ease,
			color 180ms ease,
			transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color 180ms ease;
	}

	.social-orb.is-hot {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border-color: var(--service-accent);
		transform: scale(1.1);
	}

	.social-orb-val {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.15rem;
		font-weight: 900;
		line-height: 1;
	}

	.social-orb-lbl {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.56rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		opacity: 0.78;
	}

	@keyframes orbFloat {
		0%, 100% {
			transform: translateY(0px);
		}
		50% {
			transform: translateY(-6px);
		}
	}

	.cad-viewport-open {
		min-height: 165px;
		background: transparent;
	}

	.pkg-open-svg {
		width: 100%;
		height: 135px;
		overflow: visible;
	}

	.pkg-svg-panel {
		cursor: pointer;
		outline: none;
		transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.pkg-svg-panel .pkg-march-line {
		fill: transparent;
		transition: fill 200ms ease;
	}

	.pkg-svg-panel.is-hot .pkg-march-line {
		fill: var(--service-tint);
		stroke: var(--service-accent);
	}

	.pkg-svg-label {
		fill: currentColor;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.12em;
		pointer-events: none;
	}

	/* Shared Sharp HUD Frame */
	.nb-hud {
		border: 1px solid var(--text-dark, #1c1c1c);
		border-radius: 0;
		background: #ffffff;
		display: flex;
		flex-direction: column;
	}

	:global(.dark) .nb-hud {
		border-color: rgba(255, 250, 244, 0.24);
		background: #18181e;
	}

	.nb-hud-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.65rem 0.9rem;
		border-bottom: 1px solid var(--text-dark, #1c1c1c);
		flex-wrap: wrap;
	}

	:global(.dark) .nb-hud-bar {
		border-bottom-color: rgba(255, 250, 244, 0.2);
	}

	.nb-mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		opacity: 0.72;
	}

	.nb-mono-accent {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: var(--service-ink);
	}

	/* 1. VIDEO EDITING: NLE Timeline + Jog-Wheel */
	.nle-stage {
		padding: 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.nle-tracks-wrap {
		position: relative;
		border: 1px solid var(--text-dark, #1c1c1c);
		padding: 0.6rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		overflow: hidden;
	}

	:global(.dark) .nle-tracks-wrap {
		border-color: rgba(255, 250, 244, 0.2);
	}

	.nle-playhead {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--service-ink);
		z-index: 6;
		pointer-events: none;
	}

	.playhead-cap {
		width: 8px;
		height: 8px;
		background: var(--service-ink);
		transform: translateX(-3px);
	}

	.nle-split {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		border-left: 1px dashed rgba(28, 28, 28, 0.35);
		z-index: 4;
		transition: border-color 120ms ease;
	}

	:global(.dark) .nle-split {
		border-left-color: rgba(255, 250, 244, 0.3);
	}

	.nle-split.is-hit {
		border-left: 2px solid var(--service-accent);
	}

	.nle-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.track-id {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		width: 22px;
		opacity: 0.65;
	}

	.track-lane {
		flex: 1;
		display: flex;
		gap: 4px;
		height: 22px;
	}

	.clip-seg {
		display: flex;
		align-items: center;
		padding: 0 0.45rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.56rem;
		font-weight: 800;
		border: 1px solid rgba(28, 28, 28, 0.25);
		background: rgba(28, 28, 28, 0.06);
		transition:
			background-color 150ms ease,
			color 150ms ease;
	}

	:global(.dark) .clip-seg {
		border-color: rgba(255, 250, 244, 0.2);
		background: rgba(255, 250, 244, 0.06);
	}

	.clip-seg.is-hot {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border-color: #111111;
	}

	.clip-36 {
		width: 36%;
	}
	.clip-34 {
		width: 34%;
	}
	.clip-28 {
		width: 28%;
	}
	.clip-100 {
		width: 100%;
	}
	.clip-gap-18 {
		width: 18%;
		border: none;
		background: transparent !important;
	}

	.nle-jog-bar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-top: 0.25rem;
	}

	.jog-wheel {
		width: 28px;
		height: 28px;
		border: 2px solid var(--text-dark, #1c1c1c);
		background: var(--service-accent);
		position: relative;
		flex-shrink: 0;
	}

	:global(.dark) .jog-wheel {
		border-color: #fffaf4;
	}

	.jog-notch {
		position: absolute;
		top: 2px;
		left: 50%;
		width: 3px;
		height: 7px;
		background: var(--service-on-accent);
		transform: translateX(-50%);
	}

	.jog-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.1em;
	}

	.jog-slider {
		flex: 1;
		appearance: none;
		height: 3px;
		background: rgba(28, 28, 28, 0.24);
		cursor: pointer;
	}

	:global(.dark) .jog-slider {
		background: rgba(255, 250, 244, 0.24);
	}

	.jog-slider::-webkit-slider-thumb {
		appearance: none;
		width: 12px;
		height: 12px;
		background: var(--service-accent);
		border: 1.5px solid #111111;
		border-radius: 0;
		cursor: pointer;
	}

	/* 2. BRAND IDENTITY: Kinetic Type Specimen */
	.brand-hud-grid {
		display: grid;
		grid-template-columns: 2fr 1fr;
		border-bottom: 1px solid var(--text-dark, #1c1c1c);
	}

	:global(.dark) .brand-hud-grid {
		border-bottom-color: rgba(255, 250, 244, 0.2);
	}

	.brand-type-cell {
		position: relative;
		padding: 1.25rem;
		border: none;
		border-right: 1px solid var(--text-dark, #1c1c1c);
		background: var(--service-accent);
		color: var(--service-on-accent);
		text-align: left;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-height: 128px;
		cursor: pointer;
	}

	:global(.dark) .brand-type-cell {
		border-right-color: rgba(255, 250, 244, 0.2);
	}

	.crosshair {
		position: absolute;
		width: 10px;
		height: 10px;
		border-color: currentColor;
		opacity: 0.55;
	}

	.ch-tl {
		top: 6px;
		left: 6px;
		border-top: 1.5px solid;
		border-left: 1.5px solid;
	}

	.ch-br {
		bottom: 6px;
		right: 6px;
		border-bottom: 1.5px solid;
		border-right: 1.5px solid;
	}

	.brand-aa-kinetic {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 2.5rem;
		font-weight: 900;
		line-height: 1;
		transition:
			letter-spacing 220ms ease,
			font-style 220ms ease;
	}

	.brand-type-cell.step-1 .brand-aa-kinetic {
		letter-spacing: 0.14em;
	}

	.brand-type-cell.step-2 .brand-aa-kinetic {
		font-family: 'Kinetic-LLPixel', monospace;
		letter-spacing: 0.04em;
	}

	.brand-mark-cell {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		transition:
			background-color 200ms ease,
			color 200ms ease;
	}

	.brand-k-box {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 2.2rem;
		font-weight: 900;
		line-height: 1;
	}

	.brand-swatch-strip {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	.nb-swatch {
		padding: 0.65rem 0.4rem;
		border: none;
		border-right: 1px solid var(--text-dark, #1c1c1c);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.6rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		cursor: pointer;
	}

	.nb-swatch:last-child {
		border-right: none;
	}

	.nb-swatch.is-selected {
		box-shadow: inset 0 -3px 0 var(--service-ink);
	}

	/* 3. DIGITAL EXPERIENCES: Interactive Bar Matrix */
	.nb-deploy-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.3rem 0.65rem;
		border: 1.5px solid var(--text-dark, #1c1c1c);
		background: transparent;
		color: inherit;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		cursor: pointer;
	}

	:global(.dark) .nb-deploy-toggle {
		border-color: rgba(255, 250, 244, 0.35);
	}

	.nb-deploy-toggle.is-live {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border-color: #111111;
		box-shadow: 3px 3px 0 #111111;
	}

	.status-sq {
		width: 7px;
		height: 7px;
		background: currentColor;
	}

	.digital-matrix-body {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.digital-readout-row {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1rem;
	}

	.digital-big-num {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.85rem;
		font-weight: 900;
		line-height: 1.05;
	}

	.digital-quarter-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		padding: 0.25rem 0.5rem;
		background: var(--service-tint);
		border: 1px solid var(--service-border);
		color: var(--service-ink);
	}

	.digital-bar-matrix {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.55rem;
		align-items: end;
	}

	.bar-col-btn {
		border: none;
		background: transparent;
		padding: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		cursor: pointer;
		color: inherit;
	}

	.bar-tooltip {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.58rem;
		font-weight: 800;
		opacity: 0;
		transition: opacity 150ms ease;
	}

	.bar-col-btn.is-active .bar-tooltip,
	.bar-col-btn:hover .bar-tooltip {
		opacity: 1;
		color: var(--service-ink);
	}

	.bar-track {
		width: 100%;
		height: 78px;
		border: 1px solid var(--text-dark, #1c1c1c);
		display: flex;
		align-items: flex-end;
		padding: 2px;
	}

	:global(.dark) .bar-track {
		border-color: rgba(255, 250, 244, 0.22);
	}

	.bar-fill {
		width: 100%;
		background: rgba(28, 28, 28, 0.22);
		transition:
			background-color 150ms ease,
			height 220ms ease;
	}

	:global(.dark) .bar-fill {
		background: rgba(255, 250, 244, 0.22);
	}

	.bar-col-btn.is-active .bar-fill,
	.bar-col-btn:hover .bar-fill {
		background: var(--service-accent);
	}

	.bar-lbl {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.6rem;
		font-weight: 800;
		opacity: 0.7;
	}

	/* 4. SOCIAL MEDIA: Kinetic Ticker + 3-Cell Matrix */
	.nb-ticker-wrap {
		overflow: hidden;
		border-bottom: 1px solid var(--text-dark, #1c1c1c);
		background: var(--service-accent);
		color: var(--service-on-accent);
		padding: 0.45rem 0;
		white-space: nowrap;
	}

	.nb-ticker-track {
		display: inline-flex;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 900;
		letter-spacing: 0.12em;
		animation: tickerScroll 14s linear infinite;
	}

	@keyframes tickerScroll {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-33.333%);
		}
	}

	.social-matrix-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.social-cell {
		padding: 1rem;
		border-right: 1px solid var(--text-dark, #1c1c1c);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.9rem;
		min-height: 132px;
		transition:
			transform 150ms ease,
			box-shadow 150ms ease;
	}

	:global(.dark) .social-cell {
		border-right-color: rgba(255, 250, 244, 0.22);
	}

	.social-cell:last-child {
		border-right: none;
	}

	.social-cell:hover {
		transform: translate(-2px, -2px);
		box-shadow: 4px 4px 0 #111111;
		background: var(--service-tint);
	}

	.social-cell--accent {
		background: var(--service-tint);
	}

	.social-cell-big {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.15rem;
		font-weight: 900;
		line-height: 1.1;
	}

	.social-meter {
		height: 5px;
		background: rgba(28, 28, 28, 0.14);
	}

	:global(.dark) .social-meter {
		background: rgba(255, 250, 244, 0.14);
	}

	.social-meter span {
		display: block;
		height: 100%;
		background: var(--service-ink);
	}

	/* 5. GRAPHICS & PRINT: CMYK Registration Proof */
	.print-proof-grid {
		position: relative;
		padding: 1.5rem;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	.crop-mark {
		position: absolute;
		font-family: monospace;
		font-size: 0.78rem;
		color: var(--service-ink);
		opacity: 0.75;
	}

	.cm-tl {
		top: 6px;
		left: 8px;
	}
	.cm-tr {
		top: 6px;
		right: 8px;
	}
	.cm-bl {
		bottom: 6px;
		left: 8px;
	}
	.cm-br {
		bottom: 6px;
		right: 8px;
	}

	.proof-poster {
		height: 138px;
		padding: 0.9rem;
		border: 1.5px solid #111111;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		transition:
			transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.proof-poster--accent {
		background: var(--service-accent);
		color: var(--service-on-accent);
	}

	.proof-poster--paper {
		background: #f4f2ec;
		color: #111113;
	}

	.print-proof-grid.is-split .proof-poster--accent {
		transform: translate(-4px, -3px);
		box-shadow:
			4px 4px 0 #ff2a85,
			8px 8px 0 #111111;
	}

	.print-proof-grid.is-split .proof-poster--paper {
		transform: translate(4px, 3px);
		box-shadow: -4px -4px 0 #00c2ff;
	}

	.proof-word {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.45rem;
		font-weight: 900;
		line-height: 0.95;
	}

	.proof-reg-badge {
		width: 40px;
		height: 40px;
		border: 2px solid #111113;
		display: grid;
		place-items: center;
		font-family: ui-monospace, monospace;
		font-size: 0.75rem;
		font-weight: 900;
	}

	.proof-spec-lines {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		font-family: ui-monospace, monospace;
		font-size: 0.58rem;
		font-weight: 800;
	}

	/* 6. 3D MODELS: Interactive Wireframe Viewport */
	.cad-viewport-3d {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		min-height: 175px;
		background: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 19px,
			rgba(28, 28, 28, 0.05) 19px,
			rgba(28, 28, 28, 0.05) 20px
		);
	}

	:global(.dark) .cad-viewport-3d {
		background: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 19px,
			rgba(255, 250, 244, 0.05) 19px,
			rgba(255, 250, 244, 0.05) 20px
		);
	}

	.cad-iso-svg {
		width: 112px;
		height: 112px;
		transition: transform 120ms ease-out;
	}

	.iso-outer {
		stroke: var(--service-border);
		stroke-width: 2;
		fill: transparent;
	}

	.cad-iso-svg.is-shaded .iso-outer {
		fill: var(--service-accent);
		fill-opacity: 0.85;
	}

	.iso-edge {
		stroke: var(--text-dark, #1c1c1c);
		stroke-width: 1.25;
		opacity: 0.45;
	}

	:global(.dark) .iso-edge {
		stroke: #fffaf4;
	}

	.iso-inner {
		stroke: var(--service-ink);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
		fill: none;
	}

	.cad-viewport-foot {
		width: 100%;
		display: flex;
		justify-content: space-between;
		padding-top: 0.5rem;
	}

	/* 7. PACKAGING: Animated Structural Dieline Blueprint */
	.pkg-blueprint-stage {
		position: relative;
		padding: 1.15rem;
	}

	.pkg-march-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.pkg-march-line {
		stroke: var(--service-border);
		animation: dashMarch 18s linear infinite;
	}

	@keyframes dashMarch {
		to {
			stroke-dashoffset: -200;
		}
	}

	.pkg-panels-row {
		position: relative;
		z-index: 2;
		display: grid;
		grid-template-columns: 1.2fr 0.7fr 1.1fr;
		gap: 0.65rem;
	}

	.pkg-panel {
		min-height: 118px;
		padding: 0.75rem;
		border: 1.5px dashed var(--text-dark, #1c1c1c);
		background: transparent;
		color: inherit;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		text-align: left;
		cursor: pointer;
		transition:
			transform 180ms ease,
			background-color 180ms ease,
			border-style 180ms ease;
	}

	:global(.dark) .pkg-panel {
		border-color: rgba(255, 250, 244, 0.3);
	}

	.pkg-panel.is-hot {
		border-style: solid;
		border-color: #111111;
		background: var(--service-accent);
		color: var(--service-on-accent);
		transform: translate(-2px, -3px);
		box-shadow: 4px 4px 0 #111111;
	}

	.pkg-panel--flap {
		align-items: center;
		justify-content: center;
	}

	.pkg-brand {
		font-family: var(--font-heading, 'Bricolage Grotesque', sans-serif);
		font-size: 1.15rem;
		font-weight: 900;
	}

	.pkg-tuck-tab {
		font-family: ui-monospace, monospace;
		font-size: 0.65rem;
		font-weight: 800;
		border-top: 1px dashed currentColor;
		padding-top: 0.35rem;
	}

	@media (max-width: 768px) {
		.cs-section {
			padding: 2rem 1rem;
		}
		.cs-grid-frame {
			gap: 1.15rem;
		}
		.cs-left {
			gap: 0.65rem;
		}
		.cs-headline {
			font-size: clamp(1.35rem, 6.2vw, 1.85rem);
		}
		.cs-impact-block {
			padding: 0.2rem 0 0.2rem 0.75rem;
		}
		.social-matrix-grid,
		.pkg-panels-row {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.brand-hud-grid,
		.print-proof-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.social-cell {
			min-height: 74px;
			padding: 0.65rem 0.55rem;
			gap: 0.55rem;
		}
		.social-cell-big {
			font-size: 0.92rem;
		}
		.brand-type-cell,
		.brand-mark-cell {
			min-height: 88px;
			padding: 0.75rem;
		}
		.pkg-panel {
			min-height: 72px;
			padding: 0.55rem;
		}
		.cad-hud-viewport {
			min-height: 135px;
			padding: 0.75rem;
		}
		.nle-hud,
		.fintech-hud,
		.print-proof-grid,
		.pkg-dieline-wrap {
			padding: 0.75rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.nb-ticker-track,
		.pkg-march-line {
			animation: none;
		}
		.cs-char {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
