<script>
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import '$lib/styles/fonts/about.css';
	import CircularGallery from '$lib/components/CircularGallery.svelte';
	import Masonry from '$lib/components/Masonry.svelte';
	import CardSwap from '$lib/components/CardSwap.svelte';
	import InfiniteMenu from '$lib/components/InfiniteMenu.svelte';
	import PaperCrumple from '$lib/components/PaperCrumple.svelte';
	import VideoReelStudio from '$lib/components/VideoReelStudio.svelte';
	import DigitalStage from '$lib/components/DigitalStage.svelte';
	import ModelStudioViewport from '$lib/components/ModelStudioViewport.svelte';
	import DriftWall from '$lib/components/DriftWall.svelte';
	import ServiceCaseStudyHUD from '$lib/components/ServiceCaseStudyHUD.svelte';
	import logoData from '$lib/data/logofolio.json';
	import { getServiceTheme } from '$lib/data/serviceThemes.js';

	let { data } = $props();
	let showPage = $state(false);
	let domeBgColor = $state(null);
	let isDarkMode = $state(false);
	let serviceTheme = $derived(getServiceTheme(data.project?.id));

	function isLightColor(colorStr) {
		if (!colorStr || typeof colorStr !== 'string') return false;
		const s = colorStr.trim();
		let r = 0,
			g = 0,
			b = 0;
		if (s.startsWith('#')) {
			const hex = s.slice(1);
			if (hex.length === 3) {
				r = parseInt(hex[0] + hex[0], 16);
				g = parseInt(hex[1] + hex[1], 16);
				b = parseInt(hex[2] + hex[2], 16);
			} else if (hex.length >= 6) {
				r = parseInt(hex.slice(0, 2), 16);
				g = parseInt(hex.slice(2, 4), 16);
				b = parseInt(hex.slice(4, 6), 16);
			}
		} else {
			const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
			if (!m) return false;
			r = Number(m[1]);
			g = Number(m[2]);
			b = Number(m[3]);
		}
		const lin = (c) => {
			const v = c / 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
		};
		const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
		return luminance > 0.179;
	}

	let isLightDomeBg = $derived(domeBgColor ? isLightColor(domeBgColor) : false);

	// Paper Crumple (Graphics & Print - Project 9)
	let selectedPrintIndex = $state(0);
	let paperResetKey = $state(0);
	let paperZoom = $state(1);
	let paperPanX = $state(0);
	let paperPanY = $state(0);
	let isHandDragging = $state(false);
	let handStretchX = $state(0);
	let handStretchY = $state(0);
	let handStartX = 0;
	let handStartY = 0;
	let handOriginPanX = 0;
	let handOriginPanY = 0;
	let printControlsVisible = $state(false);
	let printControlsHovering = $state(false);
	let printIdleTimer = null;

	function wakePrintControls() {
		printControlsVisible = true;
		if (printIdleTimer) clearTimeout(printIdleTimer);
		printIdleTimer = setTimeout(() => {
			if (!printControlsHovering && !isHandDragging) {
				printControlsVisible = false;
			}
		}, 1800);
	}

	function handleHandDown(e) {
		e.stopPropagation();
		wakePrintControls();
		isHandDragging = true;
		handStartX = e.clientX;
		handStartY = e.clientY;
		handOriginPanX = paperPanX;
		handOriginPanY = paperPanY;
		e.currentTarget?.setPointerCapture?.(e.pointerId);
	}

	function handleHandMove(e) {
		if (!isHandDragging) return;
		e.stopPropagation();
		wakePrintControls();
		const dx = e.clientX - handStartX;
		const dy = e.clientY - handStartY;
		const maxX = 200 * paperZoom;
		const maxY = 270 * paperZoom;
		paperPanX = Math.max(-maxX, Math.min(maxX, handOriginPanX + dx * 1.4));
		paperPanY = Math.max(-maxY, Math.min(maxY, handOriginPanY + dy * 1.4));
		// Elastic stretch clamped to +-7px for the hand icon
		handStretchX = Math.max(-7, Math.min(7, dx * 0.14));
		handStretchY = Math.max(-7, Math.min(7, dy * 0.14));
	}

	function handleHandUp(e) {
		if (!isHandDragging) return;
		e.stopPropagation();
		isHandDragging = false;
		handStretchX = 0;
		handStretchY = 0;
		e.currentTarget?.releasePointerCapture?.(e.pointerId);
		wakePrintControls();
	}

	function selectPrint(idx) {
		selectedPrintIndex = idx;
		paperZoom = 1;
		paperResetKey += 1;
	}

	function stepPaperZoom(delta) {
		paperZoom = Math.max(0.75, Math.min(1.85, +(paperZoom + delta).toFixed(2)));
	}

	onMount(() => {
		showPage = true;
		const syncTheme = () => {
			isDarkMode = document.documentElement.classList.contains('dark');
		};
		syncTheme();
		const observer = new MutationObserver(syncTheme);
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
		return () => observer.disconnect();
	});

	let logos = $derived(
		logoData.map((d, i) => ({
			...d,
			image: `/assets/work/branding/logofolio/${i + 1}.png`
		}))
	);
	let currentGroupIdx = $state(0);

	// Group images into sets of 5 for the bento carousel
	let galleryGroups = $derived.by(() => {
		const items = data.project?.gallery || [];
		const groups = [];
		for (let i = 0; i < items.length; i += 5) {
			groups.push(items.slice(i, i + 5));
		}
		return groups;
	});

	const nextGroup = () => {
		if (currentGroupIdx < galleryGroups.length - 1) currentGroupIdx++;
		else currentGroupIdx = 0;
	};

	const prevGroup = () => {
		if (currentGroupIdx > 0) currentGroupIdx--;
		else currentGroupIdx = galleryGroups.length - 1;
	};

	let currentSet = $derived(galleryGroups[currentGroupIdx] || []);
</script>

<svelte:head>
	<title>{data.project?.title || 'Project'} | YOUNIQUE</title>
</svelte:head>

{#if !data.project}
	<div class="not-found">
		<h1>Project not found.</h1>
		<a href="/">Back to home</a>
	</div>
{:else if showPage}
	<article
		class="deck-page"
		style="--service-folder: {serviceTheme.folder}; --service-accent: {serviceTheme.accent}; --service-on-accent: {serviceTheme.onAccent}; --service-ink-light: {serviceTheme.accentInkLight}; --service-ink-dark: {serviceTheme.accentInkDark}; --service-tint-light: {serviceTheme.tintLight}; --service-tint-dark: {serviceTheme.tintDark}; --service-border-light: {serviceTheme.borderLight}; --service-border-dark: {serviceTheme.borderDark};"
		in:fly={{ y: 50, duration: 800, delay: 100 }}
		out:fade
	>
		<!-- Section 1: Minimal Intro (Unified Neo-Brutalist Frame across all work pages) -->
		<section class="slide slide--intro">
			<div class="back-row" in:fade={{ duration: 500, delay: 80 }} out:fade>
				<a href="/#work" class="keycap-back-btn" aria-label="Return to Portfolio">
					<span class="keycap-top">
						<span class="keycap-label">RETURN</span>
						<svg
							class="keycap-arrow-svg"
							width="18"
							height="14"
							viewBox="0 0 20 14"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
							aria-hidden="true"
						>
							<path
								d="M17 1V8H4M4 8L8.5 3.5M4 8L8.5 12.5"
								stroke="currentColor"
								stroke-width="2.2"
								stroke-linecap="square"
								stroke-linejoin="miter"
							/>
						</svg>
					</span>
				</a>
			</div>
			<div class="nb-intro-frame">
				<div class="nb-top-grid">
					<div class="nb-cell-left">
						<h1
							class="huge-title"
							class:is-social-title={data.project.id === 7}
							aria-label={data.project.title.toUpperCase()}
						>
							{#each data.project.id === 1 ? ['BRAND', 'IDENTITY'] : data.project.id === 9 ? ['GRAPHICS', '& PRINTS'] : data.project.title.toUpperCase().split(' ') as line, li}
								<span class="title-line">
									{#each line.split('') as ch, ci}
										<span
											class="title-frame-char tf-{((li * 3 + ci) % 4) + 1}"
											class:is-space={ch === ' '}
											style="--ti: {li * 5 + ci};"
											data-char={ch}
										>{ch}</span>
									{/each}
								</span>
							{/each}
						</h1>
					</div>

					<div class="nb-cell-right">
						<div class="nb-copy-block">
							{#if data.project.id === 1}
								<p class="nb-headline">Systems engineered to be unmistakable.</p>
								<p class="nb-sub">
									Distinctive wordmarks, visual systems, and guidelines built to command attention.
								</p>
							{:else}
								<p class="nb-headline">{data.project.desc}</p>
								<p class="nb-sub">{data.project.fullDesc}</p>
							{/if}
						</div>

						<nav class="nb-actions" aria-label="Section Navigation">
							{#if data.project.id === 1}
								<a href="#logofolio" class="nb-action-tab">LOGOFOLIO &darr;</a>
								<a href="#visual-systems" class="nb-action-tab">VISUAL SYSTEMS &darr;</a>
								<a href="#guidelines" class="nb-action-tab">GUIDELINES &darr;</a>
							{:else}
								<a href="#project-showcase" class="nb-action-tab">EXPLORE WORK &darr;</a>
							{/if}
						</nav>
					</div>
				</div>

				<div class="nb-spec-strip" aria-label="Project Highlights">
					{#if data.project.id === 1}
						<div class="nb-spec-cell">WORDMARKS</div>
						<div class="nb-spec-cell">VISUAL SYSTEMS</div>
						<div class="nb-spec-cell">GUIDELINES</div>
						<div class="nb-spec-cell nb-spec-accent">
							<span class="nb-accent-tag">12+ LAUNCHES / 3 COUNTRIES</span>
						</div>
					{:else}
						<div class="nb-spec-cell">{data.project.tag || 'STUDIO WORK'}</div>
						<div class="nb-spec-cell">{data.project.year || '2024'}</div>
						<div class="nb-spec-cell">
							{data.project.stats?.[0]
								? `${data.project.stats[0].val} ${data.project.stats[0].label}`.toUpperCase()
								: 'CRAFTED IN-HOUSE'}
						</div>
						<div class="nb-spec-cell nb-spec-accent">
							<span class="nb-accent-tag">
								{(data.project.resultMetric || 'BUILT FOR IMPACT').toUpperCase()}
							</span>
						</div>
					{/if}
				</div>
			</div>
		</section>

		<!-- Section 2: Carousel Bento Gallery -->
		<section
			id="project-showcase"
			class="slide slide--gallery"
			class:is-branding={data.project.id === 1}
			class:is-digital={data.project.id === 2}
			class:is-video={data.project.id === 8}
			class:is-print={data.project.id === 9}
			class:is-packaging={data.project.id === 11}
			class:is-social={data.project.id === 7}
			class:dome-contrast-light={data.project.id === 1 && domeBgColor && isLightDomeBg}
			class:dome-contrast-dark={data.project.id === 1 && domeBgColor && !isLightDomeBg}
			style={data.project.id === 1 && domeBgColor ? `background-color: ${domeBgColor};` : ''}
		>
			{#if data.project.id === 7}
				<div class="gallery-circular">
					<CircularGallery
						items={data.project.gallery}
						bend={3}
						textColor={isDarkMode ? '#fffaf4' : '#1c1c1c'}
						borderRadius={0.02}
					/>
				</div>
			{:else if data.project.id === 1}
				<!-- Special Split Content for Branding -->
				<div
					id="logofolio"
					class="logofolio-3d-wrap"
					style={domeBgColor ? `background-color: ${domeBgColor};` : ''}
				>
					<div class="gallery-label-header">
						<h2 class="sub-label">LOGOFOLIO</h2>
					</div>

					<div class="infinite-menu-embed">
						<InfiniteMenu
							items={logos}
							onFocusChange={(info) => (domeBgColor = info?.color || null)}
						/>
					</div>
				</div>

				<!-- Section: Visual Systems -->
				<section id="visual-systems" class="brand-pillar-section">
					<div class="brand-pillar-header">
						<h2 class="sub-label">VISUAL SYSTEMS</h2>
						<p class="brand-pillar-lead">
							Modular grids, typographic hierarchies, color architecture, and repeatable brand assets.
						</p>
					</div>

					<div class="brand-pillar-grid">
						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">SYSTEM PREVIEW / COLOR</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">COLOR ARCHITECTURE</h3>
								<p class="brand-card-copy">
									Primary ink, surface, and high-contrast accent rules calibrated for digital and print.
								</p>
							</div>
						</article>

						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">SYSTEM PREVIEW / TYPE</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">TYPE HIERARCHY</h3>
								<p class="brand-card-copy">
									Expressive display weights paired with crisp geometric body scales.
								</p>
							</div>
						</article>

						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">SYSTEM PREVIEW / LAYOUT</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">MODULAR LAYOUTS</h3>
								<p class="brand-card-copy">
									Consistent framing across web, social, packaging, and campaign touchpoints.
								</p>
							</div>
						</article>
					</div>
				</section>

				<!-- Section: Guidelines -->
				<section id="guidelines" class="brand-pillar-section">
					<div class="brand-pillar-header">
						<h2 class="sub-label">GUIDELINES</h2>
						<p class="brand-pillar-lead">
							Clear documentation and governance rules so every team ships on-brand every time.
						</p>
					</div>

					<div class="brand-pillar-grid">
						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">GUIDELINE PREVIEW / MARK</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">LOGO USAGE &amp; CLEARSPACE</h3>
								<p class="brand-card-copy">
									Minimum sizing, clearspace ratios, and approved mark lockups across backgrounds.
								</p>
							</div>
						</article>

						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">GUIDELINE PREVIEW / DIRECTION</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">VOICE &amp; ART DIRECTION</h3>
								<p class="brand-card-copy">
									Photography treatment, motion pacing, and graphic tone rules in one reference.
								</p>
							</div>
						</article>

						<article class="brand-pillar-card">
							<div class="brand-placeholder-box" aria-hidden="true">
								<span class="placeholder-tag">GUIDELINE PREVIEW / HANDOFF</span>
							</div>
							<div class="brand-card-body">
								<h3 class="brand-card-title">DELIVERY PLAYBOOK</h3>
								<p class="brand-card-copy">
									Ready-to-use templates, export specs, and asset handoff kits for internal teams.
								</p>
							</div>
						</article>
					</div>
				</section>
			{:else if data.project.id === 8}
				<!-- Neo-Brutalist Split-Pane Video Reel Studio -->
				<VideoReelStudio items={data.project.gallery || []} />
			{:else if data.project.id === 2}
				<!-- Interactive 3D Digital Experiences Studio -->
				<DigitalStage />
			{:else if data.project.id === 10}
				<!-- Interactive 3D Studio Viewport with Texture Loupe -->
				<ModelStudioViewport />
			{:else if data.project.id === 9}
				<!-- Interactive Paper Crumple Studio for Graphics & Print -->
				<div class="paper-studio-container">
					<!-- Left Column: Container-Free Paper Visualizer + Auto-Hiding Vertical Zoom Fader -->
					<div class="paper-left-col">
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="paper-stage-wrapper"
							onpointermove={wakePrintControls}
							onpointerdown={wakePrintControls}
						>
							<div class="paper-pan-layer">
								{#key selectedPrintIndex}
									<PaperCrumple
										src={data.project.gallery[selectedPrintIndex]?.url || '/assets/work/graphics/1.jpg'}
										alt={data.project.gallery[selectedPrintIndex]?.title || 'Print Art'}
										width={480}
										height={640}
										sceneHeight={640}
										zoom={paperZoom}
										panX={paperPanX}
										panY={paperPanY}
										releaseBehavior="restore"
										crumpleAmount={0.75}
										crumpleDuration={0.65}
										releaseDuration={0.55}
										foldCount={9}
										foldSharpness={0.7}
										wrinkleDepth={0.7}
										creaseStrength={0.22}
										paperColor="#f4f0e8"
										paperTexture={0.3}
										draggable={true}
										returnToOrigin={true}
										lightIntensity={2.2}
										shadowOpacity={0.08}
										dragRotation={18}
										seed={selectedPrintIndex * 13 + 7}
										detail={56}
										resetKey={paperResetKey}
									/>
								{/key}
							</div>

							<div
								class="print-fader-dock"
								class:is-visible={printControlsVisible || printControlsHovering || isHandDragging}
								onpointerdown={(e) => {
									e.stopPropagation();
									wakePrintControls();
								}}
								onpointerenter={() => {
									printControlsHovering = true;
									wakePrintControls();
								}}
								onpointerleave={() => {
									printControlsHovering = false;
									wakePrintControls();
								}}
							>
								<span class="print-fader-readout">{Math.round(paperZoom * 100)}%</span>
								<div class="print-fader-slot">
									<input
										id="paper-zoom-slider"
										class="print-fader-input"
										type="range"
										min="0.75"
										max="1.85"
										step="0.05"
										bind:value={paperZoom}
										aria-label="Zoom paper visualizer"
									/>
								</div>
								<span class="print-fader-label">ZOOM</span>

								<!-- Stretchy Hand Pan Control -->
								<button
									type="button"
									class="print-hand-btn"
									class:is-dragging={isHandDragging}
									aria-label="Drag print position (double-click to center)"
									title="Drag to move print (double-click to center)"
									onpointerdown={handleHandDown}
									onpointermove={handleHandMove}
									onpointerup={handleHandUp}
									onpointercancel={handleHandUp}
									ondblclick={() => {
										paperPanX = 0;
										paperPanY = 0;
									}}
								>
									<svg
										class="print-hand-icon"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										style="transform: translate3d({handStretchX}px, {handStretchY}px, 0) scale({1 + Math.abs(handStretchX) * 0.035}, {1 + Math.abs(handStretchY) * 0.035});"
										aria-hidden="true"
									>
										<path d="M18 11V6a2 2 0 0 0-4 0v4" />
										<path d="M14 10V4a2 2 0 0 0-4 0v6" />
										<path d="M10 10.5V5a2 2 0 0 0-4 0v9" />
										<path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
									</svg>
								</button>
							</div>
						</div>
					</div>

					<!-- Right Column: Minimal Controls + Image-Only Contact Sheet -->
					<div class="paper-side-panel">
						<div class="print-toolbar">
							<span class="print-counter">
								{String(selectedPrintIndex + 1).padStart(2, '0')} / {String(data.project.gallery.length).padStart(2, '0')}
							</span>
							<div class="print-nav">
								<button
									type="button"
									class="square-nav-btn"
									onclick={() =>
										selectPrint(
											(selectedPrintIndex - 1 + data.project.gallery.length) %
												data.project.gallery.length
										)}
									aria-label="Previous Print"
								>
									←
								</button>
								<button
									type="button"
									class="square-nav-btn"
									onclick={() =>
										selectPrint((selectedPrintIndex + 1) % data.project.gallery.length)}
									aria-label="Next Print"
								>
									→
								</button>
							</div>
						</div>

						<!-- Clean Visual Contact Sheet -->
						<div class="print-thumbnails-grid">
							{#each data.project.gallery as item, idx}
								<button
									type="button"
									class="print-thumb-card {selectedPrintIndex === idx ? 'is-selected' : ''}"
									onclick={() => selectPrint(idx)}
									aria-label={item.title || `Print ${idx + 1}`}
								>
									<div class="thumb-preview">
										<img src={item.url} alt={item.title} />
									</div>
								</button>
							{/each}
						</div>
					</div>
				</div>
			{:else if data.project.id === 11}
				<DriftWall
					items={data.project.gallery}
					tileWidth={280}
					tileHeight={220}
					perspective={2400}
					depth={130}
					parallax={1}
					fade={0.3}
					pauseOnHover={true}
					grayscale={true}
					turn={0}
					tilt={0}
					gap={8}
					columns={4}
					radius={2}
					roll={1}
					dim={0.25}
					lift={100}
				/>
			{:else}
				<div class="gallery-bento layout-{data.project.id}">
					{#each currentSet as item, i}
						<div class="gallery-cell cell-{i}">
							<img src={item.url} alt={item.title} class="gallery-img" />
							<div class="cell-overlay">{item.title}</div>
						</div>
					{/each}
				</div>
				{#if data.project.id !== 8 && data.project.id !== 7 && data.project.id !== 9}
					<div class="gallery-header">
						<div class="nav-btns">
							<button class="nav-btn" onclick={prevGroup} aria-label="Previous">←</button>
							<button class="nav-btn" onclick={nextGroup} aria-label="Next">→</button>
						</div>
					</div>
				{/if}
			{/if}
		</section>

		<!-- Section 2.5: Featured Case Study & Interactive HUD Infographic -->
		<ServiceCaseStudyHUD projectId={data.project.id} />

		<!-- Section 3: Stats -->
		{#if (data.project.stats || []).length > 0}
			<section
				class="slide slide--stats"
				class:dome-contrast-light={data.project.id === 1 && domeBgColor && isLightDomeBg}
				class:dome-contrast-dark={data.project.id === 1 && domeBgColor && !isLightDomeBg}
				style={data.project.id === 1 && domeBgColor ? `background-color: ${domeBgColor};` : ''}
			>
				<div class="stats-grid">
					{#each data.project.stats as stat}
						<div class="stat-card">
							<div class="val">{stat.val}</div>
							<div class="label">{stat.label}</div>
						</div>
					{/each}
				</div>
			</section>
		{:else}
			<div class="spacer-bottom-filler" style="height: 4rem;"></div>
		{/if}
	</article>
{/if}

<style>
	:root {
		--bg-light: var(--color-5, #f4f4f4);
		--bg-dark: var(--color-3, #1c1c1c);
		--text-dark: var(--color-3, #1c1c1c);
		--text-light: var(--color-5, #f4f4f4);
	}

	.deck-page {
		--service-ink: var(--service-ink-light);
		--service-tint: var(--service-tint-light);
		--service-border: var(--service-border-light);
	}

	:global(.dark) .deck-page {
		--service-ink: var(--service-ink-dark);
		--service-tint: var(--service-tint-dark);
		--service-border: var(--service-border-dark);
	}

	.deck-page {
		background: var(--bg-light);
		color: var(--text-dark);
		min-height: 100vh;
		font-family: 'Unbounded', sans-serif;
	}

	.slide {
		min-height: 80vh;
		width: 100%;
		position: relative;
		padding: 10rem 2rem 6rem; /* Top padding for header clearance */
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.slide--intro {
		background: var(--bg-light);
		min-height: auto;
		padding: 7.5rem 2rem 4.5rem;
	}

	@media (max-width: 768px) {
		.slide--intro {
			padding: 5.5rem 1rem 2.5rem;
		}
		.back-row {
			justify-content: flex-end;
			margin-bottom: 0.75rem;
		}
		.back-row .keycap-top {
			padding: 0.38rem 0.75rem;
			gap: 0.45rem;
			box-shadow:
				inset 0 2px 0 rgba(255, 255, 255, 0.35),
				0 3px 0 #111111,
				3px 5px 0 rgba(17, 17, 17, 0.85);
		}
		.back-row .keycap-label {
			font-size: 0.76rem;
		}
		.back-row .keycap-arrow-svg {
			width: 14px;
			height: 11px;
		}
		.nb-cell-left .huge-title.is-social-title {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: 0.28em;
			row-gap: 0.15em;
			font-size: clamp(1.85rem, 8.2vw, 2.5rem);
		}
		.nb-cell-left .huge-title.is-social-title .title-line:nth-child(3) {
			flex-basis: 100%;
		}
	}

	.back-row {
		max-width: 1400px;
		width: 100%;
		margin: 0 auto 1.5rem;
		display: flex;
		align-items: center;
	}

	/* Neo-Brutalist Brand Identity Layout (Uses existing theme tokens only) */
	.nb-intro-frame {
		max-width: 1400px;
		width: 100%;
		margin: 0 auto;
		border: 2px solid var(--text-dark);
		border-radius: 0;
		background: var(--bg-light);
	}

	.nb-top-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.nb-cell-left {
		padding: 2.75rem;
		border-right: 2px solid var(--text-dark);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 1.5rem;
		min-width: 0;
	}

	.nb-cell-left .huge-title {
		font-size: clamp(2.6rem, 6.2vw, 5.5rem);
		line-height: 0.95;
		overflow-wrap: break-word;
		display: flex;
		flex-direction: column;
		gap: 0.15em;
	}

	.title-line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
	}

	/* Smooth in-place typographic morph (zero layout shift, zero highlight colors) */
	.title-frame-char {
		position: relative;
		display: inline-block;
		color: transparent !important;
		user-select: none;
	}

	.title-frame-char.is-space {
		width: 0.28em;
	}

	.title-frame-char::before {
		content: attr(data-char);
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		color: var(--text-dark);
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		pointer-events: none;
	}

	.tf-1::before {
		animation: titleMorph1 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
		animation-delay: calc(var(--ti, 0) * 0.14s);
	}
	.tf-2::before {
		animation: titleMorph2 6.0s cubic-bezier(0.22, 1, 0.36, 1) infinite;
		animation-delay: calc(var(--ti, 0) * 0.17s);
	}
	.tf-3::before {
		animation: titleMorph3 5.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
		animation-delay: calc(var(--ti, 0) * 0.15s);
	}
	.tf-4::before {
		animation: titleMorph4 6.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
		animation-delay: calc(var(--ti, 0) * 0.19s);
	}

	@keyframes titleMorph1 {
		0%,
		55%,
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
		68% {
			font-family: 'Rubik Mono One', sans-serif;
			transform: translate(-50%, -50%) scale(0.86);
			opacity: 0.85;
		}
		80% {
			font-family: 'Kinetic-LLPixel', monospace;
			transform: translate(-50%, -50%) scale(0.94);
			opacity: 1;
		}
	}

	@keyframes titleMorph2 {
		0%,
		58%,
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
		70% {
			font-family: 'Nauryz', sans-serif;
			transform: translate(-50%, -50%) scale(0.92);
			opacity: 0.88;
		}
		82% {
			font-family: 'Kalamayka', sans-serif;
			transform: translate(-50%, -50%) scale(0.9);
			opacity: 1;
		}
	}

	@keyframes titleMorph3 {
		0%,
		52%,
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
		65% {
			font-family: 'Kinetic-LLPixel', monospace;
			transform: translate(-50%, -50%) scale(0.92);
			opacity: 0.86;
		}
		78% {
			font-family: 'Rubik Mono One', sans-serif;
			transform: translate(-50%, -50%) scale(0.86);
			opacity: 1;
		}
	}

	@keyframes titleMorph4 {
		0%,
		60%,
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
		72% {
			font-family: 'Kalamayka', sans-serif;
			transform: translate(-50%, -50%) scale(0.9);
			opacity: 0.88;
		}
		84% {
			font-family: 'Nauryz', sans-serif;
			transform: translate(-50%, -50%) scale(0.94);
			opacity: 1;
		}
	}

	.nb-kicker {
		display: inline-block;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--text-dark);
		opacity: 0.75;
	}

	.nb-cell-right {
		padding: 2.75rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 2.25rem;
	}

	.nb-copy-block {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.nb-headline {
		margin: 0;
		font-size: clamp(1.45rem, 2.5vw, 2.05rem);
		line-height: 1.18;
		font-weight: 900;
		letter-spacing: -0.025em;
		color: var(--text-dark);
	}

	.nb-sub {
		margin: 0;
		font-size: 0.98rem;
		line-height: 1.55;
		font-weight: 500;
		color: var(--text-dark);
		opacity: 0.8;
		max-width: 48ch;
	}

	.nb-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.nb-action-tab {
		display: inline-flex;
		align-items: center;
		padding: 0.75rem 1.25rem;
		border: 2px solid var(--text-dark);
		border-radius: 0;
		background: transparent;
		color: var(--text-dark);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-decoration: none;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	.nb-action-tab:hover {
		background: var(--service-accent);
		color: var(--service-on-accent);
		border-color: var(--text-dark);
		box-shadow: 4px 4px 0px var(--text-dark);
		transform: translate(-2px, -2px);
	}

	.nb-action-tab:active {
		transform: translate(0, 0);
		box-shadow: 0 0 0 var(--text-dark);
	}

	.nb-spec-strip {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		border-top: 2px solid var(--text-dark);
	}

	.nb-spec-cell {
		padding: 1.15rem 1.5rem;
		border-right: 2px solid var(--text-dark);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		color: var(--text-dark);
		display: flex;
		align-items: center;
	}

	.nb-spec-cell.nb-spec-accent {
		background: var(--service-tint);
	}

	.nb-spec-cell:last-child {
		border-right: none;
	}

	.nb-accent-tag {
		display: inline-block;
		padding: 0.25rem 0.55rem;
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 1.5px solid var(--text-dark);
		border-radius: 0;
		font-weight: 900;
	}

	@media (max-width: 960px) {
		.nb-top-grid {
			grid-template-columns: 1fr;
		}
		.nb-cell-left {
			border-right: none;
			border-bottom: 2px solid var(--text-dark);
			padding: 1.25rem 1.1rem;
		}
		.nb-cell-right {
			padding: 1.25rem 1.1rem;
			gap: 1.15rem;
		}
		.nb-headline {
			font-size: 1.08rem;
		}
		.nb-sub {
			font-size: 0.86rem;
			line-height: 1.48;
		}
		.nb-action-tab {
			padding: 0.6rem 1rem;
			font-size: 0.75rem;
		}
		.nb-spec-strip {
			grid-template-columns: repeat(2, 1fr);
		}
		.nb-spec-cell:nth-child(2n) {
			border-right: none;
		}
		.nb-spec-cell:nth-child(-n + 2) {
			border-bottom: 2px solid var(--text-dark);
		}
	}

	@media (max-width: 640px) {
		.nb-spec-strip {
			grid-template-columns: minmax(0, 1.2fr) auto minmax(0, 1.2fr);
		}
		.nb-spec-cell {
			padding: 0.72rem 0.65rem;
			font-size: 0.66rem;
			letter-spacing: 0.05em;
			border-right: 2px solid var(--text-dark);
			border-bottom: 2px solid var(--text-dark);
			justify-content: center;
			text-align: center;
		}
		.nb-spec-cell:nth-child(2n) {
			border-right: 2px solid var(--text-dark);
		}
		.nb-spec-cell:nth-child(3) {
			border-right: none;
		}
		.nb-spec-cell.nb-spec-accent {
			grid-column: 1 / -1;
			border-right: none;
			border-bottom: none;
			justify-content: flex-start;
			text-align: left;
			padding: 0.75rem 0.85rem;
		}
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4rem;
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
	}

	.intro-kicker {
		display: block;
		font-size: 0.78rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		opacity: 0.55;
		margin-bottom: 1rem;
	}

	.huge-title {
		font-size: clamp(4rem, 12vw, 9rem);
		line-height: 0.85;
		font-weight: 900;
		margin: 0;
		letter-spacing: -0.04em;
	}

	.col-right {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}

	.summary {
		max-width: 58ch;
	}

	.lead-statement {
		margin: 0;
		font-size: clamp(1.35rem, 2.3vw, 1.9rem);
		line-height: 1.25;
		font-weight: 800;
		letter-spacing: -0.02em;
	}

	.p-rich {
		margin: 1.35rem 0 0;
		opacity: 0.78;
		font-size: 1.02rem;
		line-height: 1.68;
		font-weight: 500;
	}

	/* Unboxed Editorial Narrative (Container-Free Typography) */
	.editorial-narrative {
		max-width: 1400px;
		width: 100%;
		margin: 5rem auto 0;
		padding-top: 3rem;
		border-top: 1px solid rgba(128, 128, 128, 0.25);
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 3.5rem;
	}

	.editorial-item {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		background: transparent;
		border: none;
		padding: 0;
		box-shadow: none;
	}

	.editorial-head {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
	}

	.editorial-num {
		font-size: 2rem;
		font-weight: 300;
		line-height: 1;
		opacity: 0.25;
		letter-spacing: -0.04em;
	}

	.editorial-label {
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		opacity: 0.55;
		text-transform: uppercase;
	}

	.editorial-copy {
		margin: 0;
		font-size: 0.96rem;
		line-height: 1.68;
		font-weight: 500;
		opacity: 0.85;
		max-width: 42ch;
	}

	.editorial-outcome {
		margin: 0;
		font-size: clamp(1.3rem, 2.1vw, 1.7rem);
		line-height: 1.25;
		font-weight: 900;
		letter-spacing: -0.025em;
		position: relative;
		padding-bottom: 0.65rem;
	}

	.editorial-outcome::after {
		content: '';
		position: absolute;
		left: 0;
		bottom: 0;
		width: 48px;
		height: 3px;
		background: var(--service-ink);
	}

	@media (max-width: 960px) {
		.editorial-narrative {
			grid-template-columns: 1fr;
			margin-top: 3.5rem;
			padding-top: 2.25rem;
			gap: 2.5rem;
		}
	}

	/* Gallery Section */
	.slide--gallery {
		background: #1c1c1c;
		color: #fffaf4;
		min-height: auto;
		padding-top: 4.5rem;
		padding-bottom: 5rem;
		overflow-x: clip;
		transition: background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.slide--gallery.is-branding,
	.slide--gallery.is-digital,
	.slide--gallery.is-video,
	.slide--gallery.is-video {
		background-color: var(--bg-light, #fffaf4);
		background-image: radial-gradient(rgba(28, 28, 28, 0.036) 1px, transparent 1px);
		background-size: 22px 22px;
	}

	.slide--gallery.is-print {
		background: var(--bg-light, #fffaf4);
		color: var(--text-dark, #1c1c1c);
	}

	.slide--gallery.is-video {
		background-color: var(--bg-light, #fffaf4);
		background-image: radial-gradient(rgba(28, 28, 28, 0.036) 1px, transparent 1px);
		background-size: 22px 22px;
	}

	.slide--gallery.is-print {
		padding-top: 0;
		padding-bottom: 0;
		background-color: var(--bg-light, #fffaf4);
		background-image: radial-gradient(rgba(28, 28, 28, 0.036) 1px, transparent 1px);
		background-size: 22px 22px;
	}

	.slide--gallery.is-digital {
		background-color: var(--bg-light, #fffaf4);
		background-image:
			linear-gradient(rgba(28, 28, 28, 0.024) 1px, transparent 1px),
			linear-gradient(90deg, rgba(28, 28, 28, 0.024) 1px, transparent 1px);
		background-size: 36px 36px;
	}

	.slide--gallery.is-branding {
		padding-top: 0;
	}

	:global(.dark) .slide--gallery.is-branding,
	:global(.dark) .slide--gallery.is-video {
		background-color: #141418;
		color: #fffaf4;
	}

	:global(.dark) .slide--gallery.is-video {
		background-image: radial-gradient(rgba(255, 250, 244, 0.036) 1px, transparent 1px);
		background-size: 22px 22px;
	}

	:global(.dark) .slide--gallery.is-print {
		background-color: #141418;
		background-image: radial-gradient(rgba(255, 250, 244, 0.036) 1px, transparent 1px);
		background-size: 22px 22px;
		color: #fffaf4;
	}

	:global(.dark) .slide--gallery.is-digital {
		background-color: #141418;
		background-image:
			linear-gradient(rgba(255, 250, 244, 0.024) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255, 250, 244, 0.024) 1px, transparent 1px);
		background-size: 36px 36px;
		color: #fffaf4;
	}

	.slide--gallery.is-packaging {
		padding: 0;
		overflow: hidden;
	}

	.slide--gallery.is-social {
		background: var(--bg-light);
		color: var(--text-dark);
	}

	.gallery-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		max-width: 1400px;
		margin: 0 auto 2rem;
		width: 100%;
	}

	.set-indicator {
		font-weight: 800;
		text-transform: uppercase;
		font-size: 0.9rem;
		letter-spacing: 0.1em;
	}

	.gallery-circular {
		width: 100vw;
		height: 80vh;
		margin-left: calc(-50vw + 50%);
		position: relative;
		overflow: visible;
		margin-top: -4rem;
	}

	@media (max-width: 768px) {
		.gallery-circular {
			height: auto;
			margin-top: 0;
		}
	}

	.nav-btns {
		display: flex;
		gap: 1rem;
	}

	.nav-btn {
		background: var(--color-5, #fff);
		color: var(--text-dark);
		border: 3px solid var(--text-dark);
		width: 50px;
		height: 50px;
		border-radius: 50%;
		font-size: 1.5rem;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 4px 4px 0 var(--text-dark);
		transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.nav-btn:hover {
		transform: translate(-3px, -3px);
		box-shadow: 7px 7px 0 var(--text-dark);
		background: var(--service-accent);
		color: var(--service-on-accent);
	}
	.nav-btn:active {
		transform: translate(2px, 2px);
		box-shadow: 0px 0px 0 var(--text-dark);
	}

	.gallery-bento {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(2, 450px); /* Taller for 9:16 feel */
		gap: 0;
		width: 100%;
		max-width: 1400px;
		margin: 0 auto;
	}

	.gallery-cell {
		position: relative;
		border-radius: 0;
		overflow: hidden;
		background: var(--service-accent); /* Service-themed pop color placeholder */
		border: 4px solid var(--text-dark); /* Thicker neo brutal border */
		margin: -2px; /* Overlap borders */
		box-shadow: 4px 4px 0 var(--text-dark);
		transition:
			transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.3s;
	}

	.layout-1 .gallery-cell {
		border: none;
		margin: 0;
		box-shadow: none;
	}

	.gallery-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.gallery-cell:hover .gallery-img {
		transform: scale(1.05);
	}

	.cell-overlay {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 1.5rem;
		background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
		color: #fff;
		font-size: 0.8rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.gallery-cell:hover .cell-overlay {
		opacity: 1;
	}

	/* ── BENTO LAYOUTS BY SERVICE ── */

	/* 1. Branding (The Baseline) */
	.layout-1 .cell-0 {
		grid-column: span 2;
		grid-row: span 2;
	}
	.layout-1 .cell-1,
	.layout-1 .cell-2,
	.layout-1 .cell-3,
	.layout-1 .cell-4 {
		grid-column: span 1;
		grid-row: span 1;
	}

	/* 7. Social Media (Portrait / Phone Focus) */
	.layout-7 {
		grid-template-columns: repeat(5, 1fr);
		grid-template-rows: repeat(1, 700px);
	}
	.layout-7 .cell-0,
	.layout-7 .cell-1,
	.layout-7 .cell-2,
	.layout-7 .cell-3,
	.layout-7 .cell-4 {
		grid-column: span 1;
		grid-row: span 1;
	}

	/* 8. Video Editing (Cinematic Horizontal + Vertical Reels) */
	.layout-8 {
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: repeat(2, 400px);
	}
	.layout-8 .cell-0 {
		grid-column: span 2;
		grid-row: span 1;
	} /* Horizontal Feature */
	.layout-8 .cell-1 {
		grid-column: span 1;
		grid-row: span 2;
	} /* Vertical Reel Feature */
	.layout-8 .cell-2 {
		grid-column: span 1;
		grid-row: span 1;
	}
	.layout-8 .cell-3 {
		grid-column: span 1;
		grid-row: span 1;
	}
	.layout-8 .cell-4 {
		display: none;
	} /* Focus on the 4 key slots per set */

	/* 9. Graphics & Print — Interactive Paper Crumple Studio (Side-by-side) */
	.paper-studio-container {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.68fr);
		gap: 2.25rem;
		align-items: start;
	}

	.paper-side-panel {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		min-width: 0;
	}

	@media (max-width: 960px) {
		.paper-studio-container {
			grid-template-columns: 1fr;
		}
	}

	.paper-left-col {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.paper-stage-wrapper {
		position: relative;
		width: 100%;
		border: none;
		background: transparent;
		box-shadow: none;
		overflow: hidden;
	}

	.paper-pan-layer {
		width: 100%;
	}

	.print-hand-btn {
		margin-top: 0.35rem;
		width: 34px;
		height: 34px;
		padding: 0;
		border: none;
		background: transparent;
		color: inherit;
		opacity: 0.78;
		display: grid;
		place-items: center;
		cursor: grab;
		touch-action: none;
		transition:
			opacity 150ms ease,
			color 150ms ease;
	}

	.print-hand-btn:hover {
		opacity: 1;
		color: var(--service-ink);
	}

	.print-hand-btn.is-dragging {
		cursor: grabbing;
		opacity: 1;
		color: var(--service-ink);
	}

	.print-hand-icon {
		width: 20px;
		height: 20px;
		transition: transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1);
		pointer-events: none;
	}

	.print-hand-btn.is-dragging .print-hand-icon {
		transition: none;
	}

	.print-fader-dock {
		position: absolute;
		right: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
		z-index: 20;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		padding: 0.5rem;
		background: transparent;
		color: inherit;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.28s ease;
	}

	.print-fader-dock.is-visible {
		opacity: 1;
		pointer-events: auto;
	}

	.print-fader-slot {
		position: relative;
		width: 28px;
		height: 76px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.print-fader-input {
		appearance: none;
		width: 72px;
		height: 4px;
		transform: rotate(-90deg);
		background: rgba(111, 193, 227, 0.35);
		border-radius: 0;
		outline: none;
		cursor: ns-resize;
	}

	.print-fader-input::-webkit-slider-thumb {
		appearance: none;
		width: 12px;
		height: 20px;
		background: var(--service-accent);
		border: 1.5px solid currentColor;
		border-radius: 1px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
		cursor: ns-resize;
	}

	.print-fader-input::-moz-range-thumb {
		width: 12px;
		height: 20px;
		background: var(--service-accent);
		border: 1.5px solid currentColor;
		border-radius: 1px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
		cursor: ns-resize;
	}

	.print-fader-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		opacity: 0.65;
	}

	.print-fader-readout {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		opacity: 0.8;
	}

	.print-toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.print-nav {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.square-nav-btn {
		width: 34px;
		height: 34px;
		border: none;
		background: transparent;
		color: inherit;
		opacity: 0.75;
		font-size: 1.05rem;
		font-weight: 700;
		display: grid;
		place-items: center;
		cursor: pointer;
		transition:
			opacity 150ms ease,
			color 150ms ease;
	}

	.square-nav-btn:hover {
		opacity: 1;
		color: var(--service-ink);
	}

	.print-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		opacity: 0.7;
	}

	.print-thumbnails-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		width: 100%;
	}

	.print-thumb-card {
		background: transparent;
		border: none;
		padding: 0;
		cursor: pointer;
		opacity: 0.55;
		overflow: hidden;
		transition: opacity 150ms ease;
	}

	.print-thumb-card:hover {
		opacity: 0.9;
	}

	.print-thumb-card.is-selected {
		opacity: 1;
		outline: 2px solid var(--service-accent);
		outline-offset: -2px;
	}

	.thumb-preview {
		position: relative;
		width: 100%;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		background: #141414;
	}

	.thumb-preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	@media (max-width: 640px) {
		.print-thumbnails-grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 0.6rem;
		}
		.stage-hint {
			font-size: 0.55rem;
			bottom: 0.75rem;
			right: 0.75rem;
		}
	}

	/* 10. 3D Models (Sculptural Layout) */
	.layout-10 {
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(2, 450px);
	}
	.layout-10 .cell-0 {
		grid-column: span 2;
		grid-row: span 2;
	} /* Removed arched feature for square look */
	.layout-10 .cell-1 {
		grid-column: span 2;
		grid-row: span 1;
	}
	.layout-10 .cell-2,
	.layout-10 .cell-3 {
		grid-column: span 1;
		grid-row: span 1;
	}
	.layout-10 .cell-4 {
		grid-column: span 2;
		grid-row: span 1;
		visibility: hidden;
	}

	/* 11. Packaging Design (Showcase Layout) */
	.layout-11 {
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(2, 450px);
	}
	.layout-11 .cell-0 {
		grid-column: span 2;
		grid-row: span 2;
	}
	.layout-11 .cell-1,
	.layout-11 .cell-2,
	.layout-11 .cell-3,
	.layout-11 .cell-4 {
		grid-column: span 1;
		grid-row: span 1;
	}

	/* 3. Neo-Brutalist Interactive Browser */
	.interactive-wrap {
		width: 100%;
		max-width: 1400px;
		margin: 0 auto 10rem;
		padding: 0 2rem;
	}

	/* Branding 3D Section */
	.logofolio-3d-wrap {
		width: 100vw;
		margin-left: calc(-50vw + 50%);
		position: relative;
		background: var(--bg-light, #fffaf4);
		color: var(--text-dark, #1c1c1c);
		transition: background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1);
		padding-top: 3.5rem;
		padding-bottom: 4rem;
	}

	:global(.dark) .logofolio-3d-wrap {
		background: #141418;
		color: #fffaf4;
	}

	.infinite-menu-embed {
		width: 100%;
		height: 80vh;
		position: relative;
		overflow: hidden;
	}

	@media (max-width: 768px) {
		.logofolio-3d-wrap {
			padding-top: 1.25rem;
			padding-bottom: 1.25rem;
		}

		.logofolio-3d-wrap .gallery-label-header {
			margin-bottom: 0.75rem;
			padding-bottom: 0.75rem;
		}

		.infinite-menu-embed {
			height: clamp(340px, 48vh, 420px);
		}
	}

	/* Brand Identity: Visual Systems & Guidelines Sections */
	.brand-pillar-section {
		max-width: 1400px;
		width: 100%;
		margin: 7rem auto 0;
		padding: 0 2rem;
	}

	.brand-pillar-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding-bottom: 1.5rem;
		border-bottom: 2px solid rgba(28, 28, 28, 0.16);
		margin-bottom: 2rem;
	}

	:global(.dark) .brand-pillar-header {
		border-bottom-color: rgba(255, 250, 244, 0.22);
	}

	.brand-pillar-lead {
		margin: 0;
		max-width: 48ch;
		font-size: 0.95rem;
		line-height: 1.55;
		font-weight: 500;
		color: var(--text-dark, #1c1c1c);
		opacity: 0.78;
	}

	:global(.dark) .brand-pillar-lead {
		color: #fffaf4;
	}

	.brand-pillar-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border: 2px solid rgba(28, 28, 28, 0.2);
		border-radius: 0;
	}

	:global(.dark) .brand-pillar-grid {
		border-color: rgba(255, 250, 244, 0.25);
	}

	.brand-pillar-card {
		display: flex;
		flex-direction: column;
		border-right: 2px solid rgba(28, 28, 28, 0.2);
		border-radius: 0;
		background: transparent;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	:global(.dark) .brand-pillar-card {
		border-right-color: rgba(255, 250, 244, 0.25);
	}

	.brand-pillar-card:last-child {
		border-right: none;
	}

	.brand-pillar-card:hover {
		background: rgba(28, 28, 28, 0.03);
	}

	:global(.dark) .brand-pillar-card:hover {
		background: rgba(255, 250, 244, 0.04);
	}

	.brand-placeholder-box {
		aspect-ratio: 16 / 10;
		border-bottom: 2px solid rgba(28, 28, 28, 0.2);
		background: repeating-linear-gradient(
			-45deg,
			rgba(28, 28, 28, 0.035),
			rgba(28, 28, 28, 0.035) 10px,
			transparent 10px,
			transparent 20px
		);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
	}

	:global(.dark) .brand-placeholder-box {
		border-bottom-color: rgba(255, 250, 244, 0.25);
		background: repeating-linear-gradient(
			-45deg,
			rgba(255, 250, 244, 0.03),
			rgba(255, 250, 244, 0.03) 10px,
			transparent 10px,
			transparent 20px
		);
	}

	.placeholder-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		padding: 0.45rem 0.75rem;
		border: 1.5px solid rgba(28, 28, 28, 0.3);
		color: var(--text-dark, #1c1c1c);
		background: var(--bg-light, #fffaf4);
	}

	:global(.dark) .placeholder-tag {
		border-color: rgba(255, 250, 244, 0.35);
		color: var(--service-ink-dark);
		background: #141418;
	}

	.brand-card-body {
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.brand-card-title {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 900;
		letter-spacing: 0.06em;
		color: var(--text-dark, #1c1c1c);
	}

	:global(.dark) .brand-card-title {
		color: #fffaf4;
	}

	.brand-card-copy {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.55;
		font-weight: 500;
		color: var(--text-dark, #1c1c1c);
		opacity: 0.75;
	}

	:global(.dark) .brand-card-copy {
		color: #fffaf4;
	}

	@media (max-width: 960px) {
		.brand-pillar-grid {
			grid-template-columns: 1fr;
		}
		.brand-pillar-card {
			border-right: none;
			border-bottom: 2px solid rgba(255, 250, 244, 0.25);
		}
		.brand-pillar-card:last-child {
			border-bottom: none;
		}
	}

	/* Stats Section */
	.slide--stats {
		background: #1c1c1c;
		color: #fffaf4;
		min-height: auto;
		padding: 1.5rem 2rem 2.75rem;
		border-top: 1px solid rgba(255, 250, 244, 0.12);
		transition: background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.stats-grid {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 3rem;
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
		padding: 0;
	}

	.stat-card {
		background: transparent;
		padding: 0;
		border-radius: 0;
		min-height: auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		border: none;
		text-align: center;
	}

	.val {
		font-family: var(--font-heading, 'Bricolage Grotesque', system-ui, -apple-system, sans-serif);
		font-size: clamp(1.15rem, 1.8vw, 1.45rem);
		font-weight: 700;
		margin-top: 0;
		color: var(--service-ink-dark, #fffaf4);
		letter-spacing: -0.01em;
		line-height: 1.2;
	}

	.label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		opacity: 0.62;
		margin-top: 0.35rem;
		text-transform: uppercase;
		font-weight: 700;
		letter-spacing: 0.12em;
		color: #fffaf4;
	}

	.keycap-back-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		cursor: pointer;
		z-index: 5;
		padding-bottom: 5px;
		user-select: none;
	}

	/* Generous invisible hit-area around the keycap */
	.keycap-back-btn::before {
		content: '';
		position: absolute;
		inset: -14px -18px;
		background: transparent;
	}

	.keycap-top {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.55rem 1.05rem;
		background: var(--service-accent);
		color: var(--service-on-accent);
		border: 2px solid #111111;
		border-radius: 6px;
		box-shadow:
			inset 0 2px 0 rgba(255, 255, 255, 0.35),
			0 5px 0 #111111,
			4px 8px 0 rgba(17, 17, 17, 0.9);
		transition:
			transform 110ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 110ms cubic-bezier(0.2, 0, 0, 1),
			filter 150ms ease;
	}

	:global(.dark) .keycap-top {
		border-color: #0d0d0f;
		box-shadow:
			inset 0 2px 0 rgba(255, 255, 255, 0.3),
			0 5px 0 #0a0a0c,
			4px 8px 0 rgba(0, 0, 0, 0.95);
	}

	.keycap-label {
		font-family: 'Kinetic-LLPixel', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		line-height: 1;
	}

	.keycap-arrow-svg {
		display: block;
		flex-shrink: 0;
	}

	.keycap-back-btn:hover .keycap-top,
	.keycap-back-btn:focus-visible .keycap-top {
		transform: translateY(-1px);
		filter: brightness(1.04);
		box-shadow:
			inset 0 2px 0 rgba(255, 255, 255, 0.4),
			0 6px 0 #111111,
			5px 10px 0 rgba(17, 17, 17, 0.92);
	}

	.keycap-back-btn:focus-visible {
		outline: none;
	}

	.keycap-back-btn:active .keycap-top {
		transform: translateY(4px);
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.25),
			0 1px 0 #111111,
			1px 2px 0 rgba(17, 17, 17, 0.92);
	}

	:global(.dark) .keycap-back-btn:active .keycap-top {
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.2),
			0 1px 0 #0a0a0c,
			1px 2px 0 rgba(0, 0, 0, 0.95);
	}

	/* --- UNBOXED EDITORIAL JUMP LINKS --- */
	.quick-nav-links {
		display: flex;
		flex-wrap: wrap;
		gap: 2.25rem;
		margin-top: 2.25rem;
	}

	.editorial-jump {
		display: inline-flex;
		align-items: baseline;
		gap: 0.6rem;
		padding-bottom: 0.45rem;
		border-bottom: 2px solid currentColor;
		color: var(--text-dark);
		text-decoration: none;
		font-weight: 800;
		letter-spacing: 0.08em;
		font-size: 0.85rem;
		transition:
			transform 0.2s ease,
			opacity 0.2s ease;
	}

	.editorial-jump:hover {
		transform: translateY(-2px);
		opacity: 0.7;
	}

	.jump-num {
		font-weight: 400;
		opacity: 0.45;
		font-size: 0.8rem;
	}

	.jump-arrow {
		font-weight: 700;
		transition: transform 0.2s ease;
	}

	.editorial-jump:hover .jump-arrow {
		transform: translateY(2px);
	}

	.gallery-label-header {
		max-width: 1400px;
		margin: 0 auto 3rem;
		width: 100%;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		padding-bottom: 1rem;
	}

	.sub-label {
		font-size: 1.2rem;
		font-weight: 900;
		letter-spacing: 0.2em;
		color: #fffaf4;
		opacity: 0.9;
	}

	.is-branding .sub-label {
		color: var(--text-dark, #1c1c1c);
	}

	:global(.dark) .is-branding .sub-label {
		color: #fffaf4;
	}

	/* Dynamic WCAG contrast overrides when Logofolio dome background color is active */
	.dome-contrast-light .sub-label,
	:global(.dark) .dome-contrast-light .sub-label {
		color: #141414;
		opacity: 0.95;
	}

	.dome-contrast-light .gallery-label-header,
	:global(.dark) .dome-contrast-light .gallery-label-header,
	.dome-contrast-light .brand-pillar-header,
	:global(.dark) .dome-contrast-light .brand-pillar-header {
		border-bottom-color: rgba(20, 20, 20, 0.22);
	}

	.dome-contrast-light .brand-pillar-lead,
	:global(.dark) .dome-contrast-light .brand-pillar-lead {
		color: #141414;
		opacity: 0.88;
	}

	.dome-contrast-light .brand-pillar-grid,
	:global(.dark) .dome-contrast-light .brand-pillar-grid {
		border-color: rgba(20, 20, 20, 0.26);
	}

	.dome-contrast-light .brand-pillar-card,
	:global(.dark) .dome-contrast-light .brand-pillar-card {
		border-right-color: rgba(20, 20, 20, 0.26);
		border-bottom-color: rgba(20, 20, 20, 0.26);
	}

	.dome-contrast-light .brand-pillar-card:hover,
	:global(.dark) .dome-contrast-light .brand-pillar-card:hover {
		background: rgba(20, 20, 20, 0.06);
	}

	.dome-contrast-light .brand-placeholder-box,
	:global(.dark) .dome-contrast-light .brand-placeholder-box {
		border-bottom-color: rgba(20, 20, 20, 0.26);
		background: repeating-linear-gradient(
			-45deg,
			rgba(20, 20, 20, 0.06),
			rgba(20, 20, 20, 0.06) 10px,
			transparent 10px,
			transparent 20px
		);
	}

	.dome-contrast-light .brand-card-title,
	:global(.dark) .dome-contrast-light .brand-card-title {
		color: #141414;
	}

	.dome-contrast-light .brand-card-copy,
	:global(.dark) .dome-contrast-light .brand-card-copy {
		color: #141414;
		opacity: 0.84;
	}

	.slide--stats.dome-contrast-light .stat-card .val,
	.slide--stats.dome-contrast-light .stat-card .label {
		color: #141414;
	}

	.dome-contrast-dark .sub-label {
		color: #fffaf4;
	}

	.dome-contrast-dark .gallery-label-header,
	.dome-contrast-dark .brand-pillar-header {
		border-bottom-color: rgba(255, 250, 244, 0.22);
	}

	.dome-contrast-dark .brand-pillar-lead {
		color: #fffaf4;
		opacity: 0.88;
	}

	.dome-contrast-dark .brand-pillar-grid {
		border-color: rgba(255, 250, 244, 0.26);
	}

	.dome-contrast-dark .brand-pillar-card {
		border-right-color: rgba(255, 250, 244, 0.26);
		border-bottom-color: rgba(255, 250, 244, 0.26);
	}

	.dome-contrast-dark .brand-pillar-card:hover {
		background: rgba(255, 250, 244, 0.05);
	}

	.dome-contrast-dark .brand-placeholder-box {
		border-bottom-color: rgba(255, 250, 244, 0.26);
		background: repeating-linear-gradient(
			-45deg,
			rgba(255, 250, 244, 0.04),
			rgba(255, 250, 244, 0.04) 10px,
			transparent 10px,
			transparent 20px
		);
	}

	.dome-contrast-dark .brand-card-title {
		color: #fffaf4;
	}

	.dome-contrast-dark .brand-card-copy {
		color: #fffaf4;
		opacity: 0.84;
	}

	.masonry-wrap {
		width: 100%;
		max-width: 1400px;
		margin: 0 auto;
		padding: 0 1rem;
		position: relative;
		min-height: 80vh;
	}

	@media (max-width: 900px) {
		.grid {
			grid-template-columns: 1fr;
			gap: 2rem;
		}
		.huge-title {
			font-size: 3.5rem;
		}
		.summary {
			font-size: 1.1rem;
		}

		.gallery-bento {
			grid-template-columns: 1fr !important;
			grid-template-rows: auto !important;
			gap: 1.5rem;
			padding: 0 1rem;
		}

		.gallery-cell {
			grid-column: span 1 !important;
			grid-row: span 1 !important;
			height: 350px !important;
			box-shadow: 6px 6px 0 var(--text-dark);
			margin: 0;
		}

		.stats-grid {
			flex-wrap: wrap;
			gap: 1.75rem;
			padding: 0.5rem 0;
		}
		.stat-card {
			padding: 0;
			min-height: auto;
		}
		.val {
			font-size: 1.15rem;
		}
		.label {
			font-size: 0.6rem;
		}
	}
</style>
