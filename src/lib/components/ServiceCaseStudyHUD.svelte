<script>
	import { getCaseStudy } from '$lib/data/caseStudies.js';

	let { projectId } = $props();
	let cs = $derived(getCaseStudy(projectId));
</script>

{#if cs}
	<section class="case-study-section" aria-label="Featured Case Study">
		<div class="case-study-container">
			<div class="case-study-grid">
				<!-- Left 5 Columns: Narrative + Measured Impact -->
				<div class="cs-narrative">
					<div class="cs-head">
						<p class="cs-kicker">03 // FEATURED CASE STUDY</p>
						<span class="cs-client">{cs.client}</span>
						<h3 class="cs-title">{cs.title}</h3>
					</div>

					<div class="cs-impact-box">
						<div class="cs-impact-label">MEASURED IMPACT</div>
						<div class="cs-impact-value">{cs.result}</div>
					</div>

					<p class="cs-summary">{cs.summary}</p>
				</div>

				<!-- Right 7 Columns: Bespoke HUD / Infographic Showcase -->
				<div class="cs-visual-col">
					{#if cs.type === 'brand'}
						<!-- 1. Brand Identity: Identity Specimen HUD -->
						<div class="hud-frame">
							<div class="hud-top-row">
								<span class="hud-mono-muted">IDENTITY SPECIMEN</span>
								<span class="hud-pill">PRIMARY SYSTEM</span>
							</div>

							<div class="brand-specimen-grid">
								<div class="brand-type-card">
									<span class="brand-micro">DISPLAY TYPE</span>
									<span class="brand-aa">Aa Bb</span>
								</div>
								<div class="brand-mark-card">
									<span class="brand-mark-label">MARK</span>
									<div class="brand-mark-badge">K.</div>
								</div>
							</div>

							<div class="brand-swatches">
								<div class="swatch swatch-accent" title="Primary Service Accent"></div>
								<div class="swatch swatch-dark" title="Obsidian Ink"></div>
								<div class="swatch swatch-cream" title="Warm Paper"></div>
								<div class="swatch swatch-muted" title="Graphite Surface"></div>
							</div>
						</div>
					{:else if cs.type === 'digital'}
						<!-- 2. Digital Experiences: Live App Browser HUD -->
						<div class="hud-frame hud-frame--compact">
							<div class="browser-bar">
								<div class="browser-dots" aria-hidden="true">
									<span></span><span></span><span></span>
								</div>
								<span class="browser-url">app.veloce.finance/overview</span>
							</div>

							<div class="digital-hud-grid">
								<div class="digital-metric-panel">
									<div class="hud-top-row">
										<span class="hud-mono-muted">TREASURY VOLUME</span>
										<span class="hud-badge-accent">+24.8%</span>
									</div>
									<div class="digital-amount">$14,820,400</div>
									<div class="digital-bars" aria-hidden="true">
										<div class="d-bar d-bar-1"></div>
										<div class="d-bar d-bar-2"></div>
										<div class="d-bar d-bar-3"></div>
										<div class="d-bar d-bar-4 is-accent"></div>
										<div class="d-bar d-bar-5 is-accent-soft"></div>
									</div>
								</div>

								<div class="digital-cards-panel">
									<span class="hud-mono-muted">ACTIVE CARDS</span>
									<div class="digital-card-lines" aria-hidden="true">
										<div class="dc-line dc-line-full"></div>
										<div class="dc-line dc-line-short"></div>
									</div>
									<div class="digital-deploy-btn">DEPLOY</div>
								</div>
							</div>
						</div>
					{:else if cs.type === 'social'}
						<!-- 3. Social Media: Campaign Feed Grid HUD -->
						<div class="hud-frame">
							<div class="hud-top-row">
								<span class="hud-mono-muted">CAMPAIGN FEED GRID</span>
								<span class="hud-live-indicator">
									<span class="live-dot" aria-hidden="true"></span>
									LIVE METRICS
								</span>
							</div>

							<div class="social-feed-grid">
								<div class="social-tile social-tile--accent">
									<span class="tile-micro">01</span>
									<span class="tile-title">SOLA DROP</span>
								</div>
								<div class="social-tile social-tile--mid">
									<span class="hud-mono-muted">REEL</span>
									<span class="tile-stat">1.2M ▶</span>
								</div>
								<div class="social-tile social-tile--soft">
									<span class="hud-mono-muted">CAROUSEL</span>
									<span class="tile-stat tile-stat--accent">18.4% ER</span>
								</div>
							</div>
						</div>
					{:else if cs.type === 'video'}
						<!-- 4. Video Editing: NLE Editor HUD -->
						<div class="hud-frame hud-frame--compact">
							<div class="video-monitor">
								<div class="video-play-btn" aria-hidden="true">▶</div>
								<span class="video-rec-tag">REC • 4K 60FPS • RAW</span>
								<span class="video-tc-tag">00:01:14:08</span>
							</div>

							<div class="nle-tracks" aria-hidden="true">
								<div class="nle-track">
									<div class="nle-clip nle-clip-a"></div>
									<div class="nle-clip nle-clip-b"></div>
								</div>
								<div class="nle-track nle-track--audio">
									<div class="nle-clip nle-clip-c"></div>
									<div class="nle-clip nle-clip-d"></div>
								</div>
							</div>
						</div>
					{:else if cs.type === 'print'}
						<!-- 5. Graphics & Print: Swiss Print Spec HUD -->
						<div class="hud-frame">
							<div class="hud-top-row">
								<span class="hud-mono-muted">SWISS POSTER SERIES • A1</span>
								<span class="hud-mono-muted">CMYK + PANTONE</span>
							</div>

							<div class="print-poster-grid">
								<div class="poster-sheet poster-sheet--accent">
									<div class="poster-meta">
										<span>2026</span>
										<span>+</span>
									</div>
									<div class="poster-title">MONO<br />WEEK</div>
								</div>

								<div class="poster-sheet poster-sheet--paper">
									<div class="poster-circle">05</div>
									<div class="poster-rules" aria-hidden="true">
										<div class="rule-thick"></div>
										<div class="rule-thin"></div>
									</div>
								</div>
							</div>
						</div>
					{:else if cs.type === '3d'}
						<!-- 6. 3D Models: 3D Viewport HUD -->
						<div class="hud-frame hud-frame--viewport">
							<div class="hud-top-row">
								<span class="hud-mono-muted">VIEWPORT // PBR SHADER</span>
								<span class="hud-pill">128K POLYS</span>
							</div>

							<div class="viewport-svg-wrap" aria-hidden="true">
								<svg viewBox="0 0 120 120" class="viewport-svg" fill="none">
									<polygon
										points="60,10 105,35 105,85 60,110 15,85 15,35"
										class="vp-poly-outer"
										stroke-width="2"
									/>
									<line x1="60" y1="10" x2="60" y2="110" class="vp-axis" />
									<line x1="15" y1="35" x2="105" y2="85" class="vp-axis" />
									<line x1="105" y1="35" x2="15" y2="85" class="vp-axis" />
									<circle cx="60" cy="60" r="18" class="vp-ring" stroke-dasharray="3 3" />
								</svg>
							</div>

							<div class="hud-top-row">
								<span class="hud-mono-muted">ROUGHNESS: 0.18</span>
								<span class="hud-mono-muted">CYCLES 8K</span>
							</div>
						</div>
					{:else}
						<!-- 7. Packaging: Structural CAD HUD -->
						<div class="hud-frame">
							<div class="hud-top-row">
								<span class="hud-mono-muted">STRUCTURAL DIELINE // CAD</span>
								<span class="hud-mono-accent">FSC 350GSM</span>
							</div>

							<div class="cad-blueprint">
								<div class="cad-panel cad-front">
									<span class="cad-label">FRONT</span>
									<span class="cad-brand">VERVE</span>
								</div>
								<div class="cad-panel cad-flap">
									<span class="cad-flap-text">SIDE FLAP</span>
								</div>
								<div class="cad-panel cad-back">
									<span class="cad-label">BACK</span>
									<div class="cad-back-bar" aria-hidden="true"></div>
								</div>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</section>
{/if}

<style>
	.case-study-section {
		width: 100%;
		padding: 4.5rem 2rem;
		background: var(--bg-light, #fffaf4);
		color: var(--text-dark, #1c1c1c);
		border-top: 2px solid var(--text-dark, #1c1c1c);
		transition:
			background-color 0.3s ease,
			color 0.3s ease;
	}

	:global(.dark) .case-study-section {
		background: #141418;
		color: #f4f2ec;
		border-top-color: rgba(255, 250, 244, 0.14);
	}

	.case-study-container {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
	}

	.case-study-grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 2.5rem;
		align-items: center;
	}

	.cs-narrative {
		grid-column: span 5;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.cs-visual-col {
		grid-column: span 7;
	}

	@media (max-width: 1024px) {
		.cs-narrative,
		.cs-visual-col {
			grid-column: span 12;
		}
	}

	.cs-head {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.cs-kicker {
		margin: 0 0 0.25rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.74rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--service-ink);
	}

	.cs-client {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		opacity: 0.62;
	}

	.cs-title {
		margin: 0.1rem 0 0;
		font-family: var(--font-heading, 'Space Grotesk', system-ui, sans-serif);
		font-size: clamp(1.55rem, 2.5vw, 2.05rem);
		font-weight: 800;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.cs-impact-box {
		padding: 1rem 1.15rem;
		border: 2px solid var(--service-border);
		background: var(--service-tint);
		border-radius: 14px;
	}

	.cs-impact-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.65rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		opacity: 0.7;
		margin-bottom: 0.3rem;
	}

	.cs-impact-value {
		font-family: var(--font-heading, 'Space Grotesk', system-ui, sans-serif);
		font-size: 1.08rem;
		font-weight: 800;
		line-height: 1.3;
		color: var(--service-ink);
	}

	.cs-summary {
		margin: 0;
		font-size: 0.92rem;
		line-height: 1.6;
		opacity: 0.74;
	}

	/* Shared HUD Frame */
	.hud-frame {
		border-radius: 18px;
		background: #ffffff;
		border: 2px solid var(--text-dark, #1c1c1c);
		box-shadow: 10px 10px 0 var(--text-dark, #1c1c1c);
		padding: 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		transition:
			transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.hud-frame:hover {
		transform: translate(-2px, -2px);
		box-shadow: 12px 12px 0 var(--text-dark, #1c1c1c);
	}

	:global(.dark) .hud-frame {
		background: #18181e;
		border-color: rgba(255, 255, 255, 0.14);
		box-shadow: 0 22px 48px rgba(0, 0, 0, 0.45);
	}

	:global(.dark) .hud-frame:hover {
		border-color: rgba(255, 255, 255, 0.26);
		box-shadow: 0 26px 54px rgba(0, 0, 0, 0.55);
	}

	.hud-frame--compact {
		padding: 1.15rem;
		gap: 0.85rem;
	}

	.hud-frame--viewport {
		min-height: 230px;
		justify-content: space-between;
	}

	.hud-top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.hud-mono-muted {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		opacity: 0.62;
	}

	.hud-mono-accent {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: var(--service-ink);
	}

	.hud-pill {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		padding: 0.22rem 0.55rem;
		border-radius: 6px;
		background: rgba(28, 28, 28, 0.08);
		border: 1px solid rgba(28, 28, 28, 0.14);
	}

	:global(.dark) .hud-pill {
		background: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.14);
		color: rgba(255, 255, 255, 0.86);
	}

	.hud-badge-accent {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 800;
		padding: 0.2rem 0.48rem;
		border-radius: 5px;
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 1px solid rgba(28, 28, 28, 0.22);
	}

	/* 1. Brand Identity HUD */
	.brand-specimen-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.brand-type-card {
		grid-column: span 2;
		border-radius: 12px;
		padding: 1rem;
		height: 116px;
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 1.5px solid rgba(28, 28, 28, 0.22);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.brand-micro {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 800;
		letter-spacing: 0.1em;
	}

	.brand-aa {
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-size: 2.35rem;
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.03em;
	}

	.brand-mark-card {
		border-radius: 12px;
		background: #f4f2ec;
		color: #111113;
		border: 1.5px solid rgba(28, 28, 28, 0.18);
		padding: 0.85rem;
		height: 116px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.brand-mark-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.6rem;
		font-weight: 800;
		opacity: 0.6;
	}

	.brand-mark-badge {
		width: 42px;
		height: 42px;
		border-radius: 9px;
		background: #111113;
		color: #ffffff;
		display: grid;
		place-items: center;
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-weight: 800;
		font-size: 1.15rem;
	}

	.brand-swatches {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.swatch {
		height: 36px;
		border-radius: 8px;
		transition: transform 0.2s ease;
	}

	.hud-frame:hover .swatch {
		transform: translateY(-2px);
	}

	.swatch-accent {
		background: var(--service-accent);
		border: 1.5px solid rgba(28, 28, 28, 0.2);
	}
	.swatch-dark {
		background: #111113;
		border: 1px solid rgba(255, 255, 255, 0.16);
	}
	.swatch-cream {
		background: #f4f2ec;
		border: 1px solid rgba(28, 28, 28, 0.18);
	}
	.swatch-muted {
		background: #2a2a32;
	}

	/* 2. Digital Experiences HUD */
	.browser-bar {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding-bottom: 0.6rem;
		border-bottom: 1px solid rgba(28, 28, 28, 0.12);
	}

	:global(.dark) .browser-bar {
		border-bottom-color: rgba(255, 255, 255, 0.1);
	}

	.browser-dots {
		display: flex;
		gap: 0.35rem;
	}

	.browser-dots span {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: rgba(28, 28, 28, 0.22);
	}

	:global(.dark) .browser-dots span {
		background: rgba(255, 255, 255, 0.22);
	}

	.browser-url {
		margin-left: 0.45rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		opacity: 0.55;
	}

	.digital-hud-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.7rem;
	}

	.digital-metric-panel {
		grid-column: span 2;
		border-radius: 12px;
		padding: 0.9rem;
		background: rgba(28, 28, 28, 0.04);
		border: 1px solid rgba(28, 28, 28, 0.12);
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	:global(.dark) .digital-metric-panel {
		background: rgba(255, 255, 255, 0.04);
		border-color: rgba(255, 255, 255, 0.1);
	}

	.digital-amount {
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-size: 1.55rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}

	.digital-bars {
		display: flex;
		align-items: flex-end;
		gap: 0.4rem;
		height: 52px;
		padding-top: 0.4rem;
	}

	.d-bar {
		flex: 1;
		border-radius: 4px 4px 0 0;
		background: rgba(28, 28, 28, 0.14);
		transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1);
	}

	:global(.dark) .d-bar {
		background: rgba(255, 255, 255, 0.14);
	}

	.d-bar-1 {
		height: 40%;
	}
	.d-bar-2 {
		height: 58%;
	}
	.d-bar-3 {
		height: 50%;
	}
	.d-bar-4 {
		height: 82%;
	}
	.d-bar-5 {
		height: 98%;
	}

	.hud-frame:hover .d-bar-4 {
		height: 92%;
	}
	.hud-frame:hover .d-bar-5 {
		height: 100%;
	}

	.d-bar.is-accent {
		background: var(--service-accent);
	}
	.d-bar.is-accent-soft {
		background: var(--service-accent);
		opacity: 0.72;
	}

	.digital-cards-panel {
		border-radius: 12px;
		padding: 0.85rem;
		background: rgba(28, 28, 28, 0.04);
		border: 1px solid rgba(28, 28, 28, 0.12);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	:global(.dark) .digital-cards-panel {
		background: rgba(255, 255, 255, 0.04);
		border-color: rgba(255, 255, 255, 0.1);
	}

	.digital-card-lines {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.dc-line {
		height: 8px;
		border-radius: 999px;
		background: rgba(28, 28, 28, 0.16);
	}

	:global(.dark) .dc-line {
		background: rgba(255, 255, 255, 0.18);
	}

	.dc-line-short {
		width: 66%;
		opacity: 0.65;
	}

	.digital-deploy-btn {
		height: 28px;
		border-radius: 7px;
		background: var(--service-accent);
		color: var(--service-on-accent);
		display: grid;
		place-items: center;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.08em;
	}

	/* 3. Social Media HUD */
	.hud-live-indicator {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		color: var(--service-ink);
	}

	.live-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--service-ink);
		animation: hudPulse 1.6s ease-in-out infinite;
	}

	@keyframes hudPulse {
		0%,
		100% {
			opacity: 1;
			transform: scale(1);
		}
		50% {
			opacity: 0.45;
			transform: scale(0.8);
		}
	}

	.social-feed-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.7rem;
	}

	.social-tile {
		aspect-ratio: 1 / 1;
		border-radius: 12px;
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.social-tile--accent {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 1.5px solid rgba(28, 28, 28, 0.2);
	}

	.social-tile--mid {
		background: rgba(28, 28, 28, 0.06);
		border: 1px solid rgba(28, 28, 28, 0.14);
	}

	.social-tile--soft {
		background: var(--service-tint);
		border: 1px solid var(--service-border);
	}

	:global(.dark) .social-tile--mid {
		background: rgba(255, 255, 255, 0.09);
		border-color: rgba(255, 255, 255, 0.12);
	}

	.tile-micro {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
	}

	.tile-title {
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-size: 0.88rem;
		font-weight: 800;
		line-height: 1.15;
	}

	.tile-stat {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8rem;
		font-weight: 800;
	}

	.tile-stat--accent {
		color: var(--service-ink);
	}

	/* 4. Video Editing HUD */
	.video-monitor {
		height: 122px;
		border-radius: 12px;
		background: linear-gradient(135deg, #27272e 0%, #0d0d10 100%);
		border: 1px solid rgba(255, 255, 255, 0.12);
		position: relative;
		display: grid;
		place-items: center;
		overflow: hidden;
	}

	.video-play-btn {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--service-accent);
		color: var(--service-on-accent);
		display: grid;
		place-items: center;
		font-size: 0.95rem;
		box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
		transition: transform 0.25s ease;
	}

	.hud-frame:hover .video-play-btn {
		transform: scale(1.08);
	}

	.video-rec-tag {
		position: absolute;
		top: 0.65rem;
		left: 0.8rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.72);
	}

	.video-tc-tag {
		position: absolute;
		bottom: 0.65rem;
		right: 0.8rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.72);
	}

	.nle-tracks {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding-top: 0.25rem;
	}

	.nle-track {
		height: 18px;
		border-radius: 5px;
		background: rgba(28, 28, 28, 0.06);
		display: flex;
		gap: 0.3rem;
		padding: 2px;
	}

	.nle-track--audio {
		height: 15px;
	}

	:global(.dark) .nle-track {
		background: rgba(255, 255, 255, 0.06);
	}

	.nle-clip {
		border-radius: 3px;
		height: 100%;
	}

	.nle-clip-a {
		width: 34%;
		background: var(--service-accent);
		opacity: 0.9;
	}

	.nle-clip-b {
		width: 50%;
		background: var(--service-accent);
		opacity: 0.48;
	}

	.nle-clip-c {
		width: 22%;
		background: rgba(28, 28, 28, 0.25);
	}

	.nle-clip-d {
		width: 66%;
		background: rgba(28, 28, 28, 0.14);
	}

	:global(.dark) .nle-clip-c {
		background: rgba(255, 255, 255, 0.26);
	}

	:global(.dark) .nle-clip-d {
		background: rgba(255, 255, 255, 0.15);
	}

	/* 5. Graphics & Print HUD */
	.print-poster-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.poster-sheet {
		height: 148px;
		border-radius: 12px;
		padding: 0.9rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.poster-sheet--accent {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 1.5px solid rgba(28, 28, 28, 0.2);
	}

	.poster-sheet--paper {
		background: #f4f2ec;
		color: #111113;
		border: 1.5px solid rgba(28, 28, 28, 0.18);
	}

	.poster-meta {
		display: flex;
		justify-content: space-between;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
	}

	.poster-title {
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-size: 1.35rem;
		font-weight: 800;
		line-height: 0.98;
		letter-spacing: -0.02em;
	}

	.poster-circle {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		border: 2px solid #111113;
		display: grid;
		place-items: center;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
	}

	.poster-rules {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.rule-thick {
		height: 6px;
		width: 100%;
		background: #111113;
	}

	.rule-thin {
		height: 6px;
		width: 66%;
		background: rgba(17, 17, 19, 0.35);
	}

	/* 6. 3D Models Viewport HUD */
	.viewport-svg-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.4rem 0;
	}

	.viewport-svg {
		width: 104px;
		height: 104px;
		transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.hud-frame:hover .viewport-svg {
		transform: rotate(12deg) scale(1.04);
	}

	.vp-poly-outer {
		stroke: var(--service-border);
		fill: var(--service-tint);
	}

	.vp-axis {
		stroke: rgba(28, 28, 28, 0.28);
	}

	:global(.dark) .vp-axis {
		stroke: rgba(255, 255, 255, 0.25);
	}

	.vp-ring {
		stroke: var(--service-ink);
	}

	/* 7. Packaging CAD HUD */
	.cad-blueprint {
		height: 150px;
		border-radius: 12px;
		border: 1.5px dashed rgba(28, 28, 28, 0.28);
		background: rgba(28, 28, 28, 0.02);
		padding: 0.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
	}

	:global(.dark) .cad-blueprint {
		border-color: rgba(255, 255, 255, 0.24);
		background: rgba(255, 255, 255, 0.02);
	}

	.cad-panel {
		height: 98px;
		border-radius: 8px;
		padding: 0.5rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.cad-front {
		width: 82px;
		border: 2px solid var(--service-border);
		background: var(--service-tint);
	}

	.cad-flap {
		width: 50px;
		border: 1.5px dashed rgba(28, 28, 28, 0.32);
		justify-content: center;
		align-items: center;
	}

	:global(.dark) .cad-flap {
		border-color: rgba(255, 255, 255, 0.3);
	}

	.cad-flap-text {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.56rem;
		font-weight: 700;
		opacity: 0.55;
		transform: rotate(-90deg);
		white-space: nowrap;
	}

	.cad-back {
		width: 82px;
		border: 1.5px solid rgba(28, 28, 28, 0.22);
	}

	:global(.dark) .cad-back {
		border-color: rgba(255, 255, 255, 0.22);
	}

	.cad-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.55rem;
		font-weight: 700;
		opacity: 0.68;
	}

	.cad-brand {
		font-family: var(--font-heading, 'Space Grotesk', sans-serif);
		font-size: 0.8rem;
		font-weight: 800;
	}

	.cad-back-bar {
		height: 12px;
		width: 100%;
		border-radius: 3px;
		background: rgba(28, 28, 28, 0.18);
	}

	:global(.dark) .cad-back-bar {
		background: rgba(255, 255, 255, 0.2);
	}

	@media (max-width: 768px) {
		.case-study-section {
			padding: 3rem 1.25rem;
		}
	}
</style>
