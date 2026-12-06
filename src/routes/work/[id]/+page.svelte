<script>
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import '$lib/styles/fonts/about.css';
	import CircularGallery from '$lib/components/CircularGallery.svelte';
	import Masonry from '$lib/components/Masonry.svelte';
	import CardSwap from '$lib/components/CardSwap.svelte';
	import InfiniteMenu from '$lib/components/InfiniteMenu.svelte';
	import PaperCrumple from '$lib/components/PaperCrumple.svelte';
	import DepthCarousel from '$lib/components/DepthCarousel.svelte';
	import DigitalStage from '$lib/components/DigitalStage.svelte';
	import logoData from '$lib/data/logofolio.json';

	let { data } = $props();
	let showPage = $state(false);
	let domeBgColor = $state(null);

	// Paper Crumple (Graphics & Print - Project 9)
	let selectedPrintIndex = $state(0);
	let paperResetKey = $state(0);
	let paperZoom = $state(1);

	function selectPrint(idx) {
		selectedPrintIndex = idx;
		paperZoom = 1;
		paperResetKey += 1;
	}

	function stepPaperZoom(delta) {
		paperZoom = Math.max(0.75, Math.min(1.85, +(paperZoom + delta).toFixed(2)));
	}

	// Video Showcase (Video Editing - Project 8)
	let selectedVideoIndex = $state(0);
	let thumbnailTrackRef = $state(null);
	let isThumbDragging = $state(false);
	let thumbStartX = 0;
	let thumbScrollLeft = 0;
	let thumbHasMoved = false;

	function onThumbPointerDown(e) {
		if (!thumbnailTrackRef) return;
		isThumbDragging = true;
		thumbHasMoved = false;
		thumbStartX = e.pageX - thumbnailTrackRef.offsetLeft;
		thumbScrollLeft = thumbnailTrackRef.scrollLeft;
	}

	function onThumbPointerMove(e) {
		if (!isThumbDragging || !thumbnailTrackRef) return;
		const x = e.pageX - thumbnailTrackRef.offsetLeft;
		const walk = x - thumbStartX;
		if (Math.abs(walk) > 5) {
			thumbHasMoved = true;
		}
		thumbnailTrackRef.scrollLeft = thumbScrollLeft - walk;
	}

	function onThumbPointerUp() {
		isThumbDragging = false;
	}

	function selectThumbnail(index) {
		if (thumbHasMoved) return; // Prevent selection if user was dragging
		selectedVideoIndex = index;
		centerActiveThumbnail(index);
	}

	function centerActiveThumbnail(index) {
		if (!thumbnailTrackRef) return;
		const cards = thumbnailTrackRef.querySelectorAll('.thumbnail-card');
		const card = cards[index];
		if (!card) return;
		const targetLeft =
			card.offsetLeft - thumbnailTrackRef.clientWidth / 2 + card.offsetWidth / 2;
		thumbnailTrackRef.scrollTo({
			left: Math.max(0, targetLeft),
			behavior: 'smooth'
		});
	}

	function scrollThumbnails(direction) {
		if (!thumbnailTrackRef) return;
		thumbnailTrackRef.scrollBy({ left: 380 * direction, behavior: 'smooth' });
	}

	$effect(() => {
		const idx = selectedVideoIndex;
		if (!isThumbDragging) {
			centerActiveThumbnail(idx);
		}
	});

	onMount(() => {
		showPage = true;
	});

	let logos = $derived(
		logoData.map((d, i) => ({
			...d,
			image: `/assets/branding/logofolio/${i + 1}.png`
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
	<a href="/#work" class="minimal-back-btn" aria-label="Back to Portfolio" in:fade={{ duration: 800, delay: 100 }} out:fade>
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
			<line x1="19" y1="12" x2="5" y2="12"></line>
			<polyline points="12 19 5 12 12 5"></polyline>
		</svg>
	</a>
	<article class="deck-page" in:fly={{ y: 50, duration: 800, delay: 100 }} out:fade>
		<!-- Section 1: Minimal Intro (Unified Neo-Brutalist Frame across all work pages) -->
		<section class="slide slide--intro">
			<div class="nb-intro-frame">
				<div class="nb-top-grid">
					<div class="nb-cell-left">
						<h1 class="huge-title" aria-label={data.project.title.toUpperCase()}>
							{#each data.project.id === 1 ? ['BRAND', 'IDENTITY'] : data.project.title.toUpperCase().split(' ') as line, li}
								<span class="title-line">
									{#each line.split('') as ch, ci}
										<span
											class="title-frame-char tf-{((li * 3 + ci) % 4) + 1}"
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
			style={data.project.id === 1 && domeBgColor ? `background-color: ${domeBgColor};` : ''}
		>
			{#if data.project.id === 7}
				<div class="gallery-circular">
					<CircularGallery
						items={data.project.gallery}
						bend={3}
						textColor="#FFFFFF"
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
				<!-- Dynamic Cuts - Depth Carousel for Video Editing -->
				<div class="gallery-label-header">
					<h2 class="sub-label">DYNAMIC EDITS | CUTS</h2>
				</div>
				<div class="depth-carousel-wrapper">
					<DepthCarousel
						items={(data.project.gallery || []).map((it, idx) => ({
							image: it.url,
							video: it.video || `/videos/cut-${idx + 1}.mp4`,
							title: it.title || `Video Reel #${idx + 1}`,
							alt: it.title || 'Dynamic Video Cut'
						}))}
						selectedIndex={selectedVideoIndex}
						onChange={(idx) => (selectedVideoIndex = idx)}
						depth={180}
						spread={160}
						tilt={16}
						tiltDirection="right"
						perspective={1000}
						visibleCards={4}
						falloff={0.24}
						blur={4}
						autoplay={true}
						autoplayDelay={3200}
						loop={true}
						cardWidth={500}
						cardHeight={740}
						radius={20}
						duration={800}
						showIndicators={false}
					/>
				</div>

				<!-- Video Thumbnails Section -->
				<div class="video-thumbnails-section">
					<div class="thumbnails-header">
						<div class="thumbnails-title-group">
							<h3 class="thumbnails-heading">CURATED CUTS & REELS</h3>
							<span class="counter-badge">
								{selectedVideoIndex + 1} / {(data.project.gallery || []).length}
							</span>
						</div>
						<div class="thumbnails-controls">
							<p class="thumbnails-hint">Click or drag with mouse to browse</p>
							<div class="thumbnails-arrows">
								<button
									type="button"
									class="thumb-arrow-btn"
									onclick={() => scrollThumbnails(-1)}
									aria-label="Scroll thumbnails left"
								>
									←
								</button>
								<button
									type="button"
									class="thumb-arrow-btn"
									onclick={() => scrollThumbnails(1)}
									aria-label="Scroll thumbnails right"
								>
									→
								</button>
							</div>
						</div>
					</div>

					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="thumbnails-track-wrap"
						class:is-dragging={isThumbDragging}
						bind:this={thumbnailTrackRef}
						onpointerdown={onThumbPointerDown}
						onpointermove={onThumbPointerMove}
						onpointerup={onThumbPointerUp}
						onpointercancel={onThumbPointerUp}
						onpointerleave={onThumbPointerUp}
					>
						<div class="thumbnails-track">
							{#each data.project.gallery || [] as item, i}
								<button
									type="button"
									class="thumbnail-card"
									class:is-active={selectedVideoIndex === i}
									onclick={() => selectThumbnail(i)}
									aria-label="View cut {item.title || i + 1}"
								>
									<div class="thumbnail-preview">
										<img
											src={item.url}
											alt={item.title || `Cut ${i + 1}`}
											loading="lazy"
											draggable="false"
										/>
										<div class="thumbnail-play-icon">
											<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
												<path d="M8 5v14l11-7z" />
											</svg>
										</div>
										<span class="thumbnail-duration">
											0:{String(25 + ((i * 7) % 35)).padStart(2, '0')}
										</span>
									</div>
									<div class="thumbnail-meta">
										<span class="thumbnail-num">CUT #{String(i + 1).padStart(2, '0')}</span>
										<span class="thumbnail-name">{item.title}</span>
									</div>
								</button>
							{/each}
						</div>
					</div>
				</div>
			{:else if data.project.id === 2}
				<!-- Interactive 3D Digital Experiences Studio -->
				<div class="gallery-label-header">
					<h2 class="sub-label">DIGITAL | EXPERIENCES</h2>
				</div>
				<DigitalStage />
			{:else if data.project.id === 9}
				<!-- Interactive Paper Crumple Studio for Graphics & Print -->
				<div class="paper-studio-container">
					<!-- Left Column: Bigger Native-Zoomable Paper Visualizer + Smooth Zoom Controls -->
					<div class="paper-left-col">
						{#key selectedPrintIndex}
							<div class="paper-stage-wrapper">
								<PaperCrumple
									src={data.project.gallery[selectedPrintIndex]?.url || '/assets/graphics/1.jpg'}
									alt={data.project.gallery[selectedPrintIndex]?.title || 'Print Art'}
									width={400}
									height={540}
									sceneHeight={640}
									zoom={paperZoom}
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
									shadowOpacity={0.22}
									dragRotation={18}
									seed={selectedPrintIndex * 13 + 7}
									detail={56}
									resetKey={paperResetKey}
								/>

								<div class="stage-hint">
									<span>DRAG TO CRUMPLE</span>
								</div>
							</div>
						{/key}

						<div class="paper-zoom-bar">
							<label class="zoom-label" for="paper-zoom-slider">ZOOM</label>
							<button
								type="button"
								class="zoom-step-btn"
								onclick={() => stepPaperZoom(-0.15)}
								aria-label="Zoom out"
							>
								-
							</button>
							<input
								id="paper-zoom-slider"
								class="zoom-slider"
								type="range"
								min="0.75"
								max="1.85"
								step="0.05"
								bind:value={paperZoom}
								aria-label="Zoom paper visualizer"
							/>
							<button
								type="button"
								class="zoom-step-btn"
								onclick={() => stepPaperZoom(0.15)}
								aria-label="Zoom in"
							>
								+
							</button>
							<span class="zoom-readout">{Math.round(paperZoom * 100)}%</span>
							<button
								type="button"
								class="zoom-reset-btn"
								onclick={() => {
									paperZoom = 1;
									paperResetKey += 1;
								}}
							>
								RESET
							</button>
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

		<!-- Section 3: Stats -->
		{#if (data.project.stats || []).length > 0}
			<section class="slide slide--stats">
				<div class="stats-grid">
					{#each data.project.stats as stat, si}
						<div class="stat-card">
							<div class="val" aria-label={stat.val}>
								{#each stat.val.split(' ') as word, wi}
									<span
										class="stat-kinetic-word stat-loop-{((si + wi) % 4) + 1}"
										data-word={word}>{word}</span
									>{#if wi < stat.val.split(' ').length - 1}{' '}{/if}
								{/each}
							</div>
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
		padding: 8.5rem 2rem 4.5rem;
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
		background: var(--text-dark);
		color: var(--bg-light);
		box-shadow: 4px 4px 0px var(--color-1);
		transform: translate(-2px, -2px);
	}

	.nb-action-tab:active {
		transform: translate(0, 0);
		box-shadow: 0 0 0 var(--color-1);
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

	.nb-spec-cell:last-child {
		border-right: none;
	}

	.nb-accent-tag {
		display: inline-block;
		padding: 0.25rem 0.55rem;
		background: var(--color-1);
		color: #111111;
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
			padding: 1.75rem;
		}
		.nb-cell-right {
			padding: 1.75rem;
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

	@media (max-width: 560px) {
		.nb-spec-strip {
			grid-template-columns: 1fr;
		}
		.nb-spec-cell {
			border-right: none;
			border-bottom: 2px solid var(--text-dark);
		}
		.nb-spec-cell:last-child {
			border-bottom: none;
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
		background: var(--color-1, #ffd600);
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

	.slide--gallery.is-branding {
		padding-top: 0;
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
		overflow: hidden;
		margin-top: -12rem;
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
		background: var(--color-1, #ffd200);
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
		background: var(--color-1, #ffd200); /* Neo brutalist pop color placeholder */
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
		border-radius: 0;
		border: 2px solid rgba(255, 250, 244, 0.22);
		background: #141414;
		box-shadow: none;
		overflow: hidden;
	}

	.zoom-step-btn {
		width: 28px;
		height: 28px;
		border: 1.5px solid rgba(255, 250, 244, 0.28);
		border-radius: 0;
		background: transparent;
		color: #fffaf4;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.95rem;
		font-weight: 800;
		display: grid;
		place-items: center;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}

	.zoom-step-btn:hover {
		background: var(--color-1, #fdd803);
		color: #111;
		border-color: var(--color-1, #fdd803);
	}

	.stage-hint {
		position: absolute;
		bottom: 1rem;
		right: 1rem;
		z-index: 10;
		padding: 0.3rem 0.65rem;
		background: rgba(20, 20, 20, 0.85);
		color: rgba(255, 250, 244, 0.7);
		border: 1px solid rgba(255, 250, 244, 0.2);
		border-radius: 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		pointer-events: none;
	}

	.paper-zoom-bar {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.8rem 1rem;
		border: 2px solid rgba(255, 250, 244, 0.22);
		border-top: none;
		background: #161616;
	}

	.zoom-label,
	.zoom-readout {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.74rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		color: #fffaf4;
		opacity: 0.8;
		min-width: 3.2ch;
	}

	.zoom-slider {
		flex: 1;
		appearance: none;
		height: 3px;
		background: rgba(255, 250, 244, 0.22);
		outline: none;
		cursor: pointer;
	}

	.zoom-slider::-webkit-slider-thumb {
		appearance: none;
		width: 14px;
		height: 14px;
		background: var(--color-1, #fdd803);
		border: 1.5px solid #111;
		border-radius: 0;
		cursor: pointer;
	}

	.zoom-slider::-moz-range-thumb {
		width: 14px;
		height: 14px;
		background: var(--color-1, #fdd803);
		border: 1.5px solid #111;
		border-radius: 0;
		cursor: pointer;
	}

	.zoom-reset-btn {
		padding: 0.35rem 0.7rem;
		border: 1.5px solid rgba(255, 250, 244, 0.3);
		border-radius: 0;
		background: transparent;
		color: #fffaf4;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.7rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}

	.zoom-reset-btn:hover {
		background: var(--color-1, #fdd803);
		color: #111;
		border-color: var(--color-1, #fdd803);
	}

	.print-toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 0.85rem;
		border-bottom: 2px solid rgba(255, 250, 244, 0.18);
	}

	.print-nav {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.square-nav-btn {
		width: 36px;
		height: 36px;
		border: 1.5px solid rgba(255, 250, 244, 0.28);
		border-radius: 0;
		background: transparent;
		color: #fffaf4;
		font-size: 1rem;
		font-weight: 700;
		display: grid;
		place-items: center;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}

	.square-nav-btn:hover {
		background: var(--color-1, #fdd803);
		color: #111;
		border-color: var(--color-1, #fdd803);
	}

	.print-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.85rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		color: rgba(255, 250, 244, 0.75);
	}

	.print-thumbnails-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		width: 100%;
	}

	.print-thumb-card {
		background: transparent;
		border: 2px solid rgba(255, 250, 244, 0.14);
		border-radius: 0;
		padding: 0;
		cursor: pointer;
		opacity: 0.58;
		overflow: hidden;
		transition:
			opacity 150ms ease,
			border-color 150ms ease,
			transform 150ms ease;
	}

	.print-thumb-card:hover {
		opacity: 0.95;
		border-color: rgba(255, 250, 244, 0.5);
	}

	.print-thumb-card.is-selected {
		opacity: 1;
		border-color: var(--color-1, #fdd803);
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
		background: #1c1c1c;
		transition: background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1);
		padding-top: 3.5rem;
		padding-bottom: 4rem;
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
		border-bottom: 2px solid rgba(255, 250, 244, 0.22);
		margin-bottom: 2rem;
	}

	.brand-pillar-lead {
		margin: 0;
		max-width: 48ch;
		font-size: 0.95rem;
		line-height: 1.55;
		font-weight: 500;
		color: #fffaf4;
		opacity: 0.78;
	}

	.brand-pillar-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border: 2px solid rgba(255, 250, 244, 0.25);
		border-radius: 0;
	}

	.brand-pillar-card {
		display: flex;
		flex-direction: column;
		border-right: 2px solid rgba(255, 250, 244, 0.25);
		border-radius: 0;
		background: transparent;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	.brand-pillar-card:last-child {
		border-right: none;
	}

	.brand-pillar-card:hover {
		background: rgba(255, 250, 244, 0.04);
	}

	.brand-placeholder-box {
		aspect-ratio: 16 / 10;
		border-bottom: 2px solid rgba(255, 250, 244, 0.25);
		background: repeating-linear-gradient(
			-45deg,
			rgba(255, 250, 244, 0.03),
			rgba(255, 250, 244, 0.03) 10px,
			transparent 10px,
			transparent 20px
		);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
	}

	.placeholder-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		padding: 0.45rem 0.75rem;
		border: 1.5px solid rgba(255, 250, 244, 0.35);
		color: var(--color-1, #ffd600);
		background: #1c1c1c;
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
		color: #fffaf4;
	}

	.brand-card-copy {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.55;
		font-weight: 500;
		color: #fffaf4;
		opacity: 0.72;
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
		background: var(--bg-light);
		min-height: auto;
		padding: 1.5rem 2rem;
		transition: background-color 0.3s ease;
	}

	:global(.dark) .slide--stats {
		background: var(--color-5, #3d3d3d);
	}

	.stats-grid {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 4.5rem;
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

	.stat-card:first-child {
		background: transparent;
		color: inherit;
	}

	.small-icon {
		display: none;
	}

	.val {
		font-family: 'Space Mono', monospace;
		font-size: clamp(2.1rem, 3.6vw, 3rem);
		font-weight: 700;
		margin-top: 0;
		color: var(--color-3, #1c1c1c);
		letter-spacing: -0.02em;
		transition: color 0.3s ease;
	}

	:global(.dark) .val {
		color: var(--color-1, #fdd803) !important;
	}

	.stat-kinetic-word {
		position: relative;
		display: inline-block;
		color: transparent !important;
		user-select: none;
		white-space: pre;
	}

	.stat-kinetic-word::before {
		content: attr(data-word);
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		color: var(--color-3, #1c1c1c);
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		transition: font-family 0.1s ease;
		pointer-events: none;
	}

	:global(.dark) .stat-kinetic-word::before {
		color: var(--color-1, #fdd803);
	}

	@keyframes statWordKinetic1 {
		0%,
		70% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
		72% {
			font-family: 'Kinetic-LLPixel';
			transform: translate(-50%, -50%) rotate(1deg) scale(0.92);
		}
		75% {
			font-family: 'Rubik Mono One';
			transform: translate(-50%, -50%) rotate(-1.5deg) scale(0.88);
		}
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
	}

	@keyframes statWordKinetic2 {
		0%,
		73% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
		76% {
			font-family: 'Nauryz';
			transform: translate(-50%, -50%) rotate(1.2deg) scale(0.95);
		}
		80% {
			font-family: 'Kalamayka';
			transform: translate(-50%, -50%) rotate(-1deg) scale(0.92);
		}
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
	}

	@keyframes statWordKinetic3 {
		0%,
		65% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
		70% {
			font-family: 'Rubik Mono One';
			transform: translate(-50%, -50%) rotate(1.5deg) scale(0.88);
		}
		74% {
			font-family: 'Kinetic-LLPixel';
			transform: translate(-50%, -50%) rotate(-2deg) scale(0.92);
		}
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
	}

	@keyframes statWordKinetic4 {
		0%,
		78% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
		82% {
			font-family: 'Kalamayka';
			transform: translate(-50%, -50%) rotate(1.5deg) scale(0.92);
		}
		86% {
			font-family: 'Nauryz';
			transform: translate(-50%, -50%) rotate(-1deg) scale(0.95);
		}
		100% {
			font-family: inherit;
			transform: translate(-50%, -50%) rotate(0deg) scale(1);
		}
	}

	.stat-loop-1::before {
		animation: statWordKinetic1 9.5s infinite 0.2s;
	}
	.stat-loop-2::before {
		animation: statWordKinetic2 12s infinite 3s;
	}
	.stat-loop-3::before {
		animation: statWordKinetic3 14.5s infinite 1.5s;
	}
	.stat-loop-4::before {
		animation: statWordKinetic4 17s infinite 0.9s;
	}

	.label {
		font-family: 'Unbounded', sans-serif; /* Standard grotesk look */
		font-size: 0.75rem;
		opacity: 0.65;
		margin-top: 0.5rem;
		text-transform: uppercase;
		font-weight: 700;
		letter-spacing: 0.1em;
		color: var(--color-3, #1c1c1c);
		transition: color 0.3s ease, opacity 0.3s ease;
	}

	:global(.dark) .label {
		color: #fffaf4 !important;
		opacity: 0.85 !important;
	}

	.minimal-back-btn {
		position: fixed;
		top: 8.5rem; /* Moved further down below the main header */
		left: 1.5rem;
		width: 44px;
		height: 44px;
		background: var(--color-5); /* Always matches light mode theme or paper bg */
		color: var(--color-3);
		border: 3px solid var(--color-3);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		box-shadow: 4px 4px 0 var(--color-3);
		transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
		text-decoration: none;
	}

	:global(.dark) .minimal-back-btn {
		background: var(--color-1); /* Pop yellow on dark mode back icon */
		color: #1c1c1c; /* Force dark icon color for contrast */
		border-color: #1c1c1c;
		box-shadow: 4px 4px 0 #1c1c1c;
	}

	:global(.dark) .minimal-back-btn:hover {
		box-shadow: 7px 7px 0 #1c1c1c;
	}

	:global(.dark) .minimal-back-btn:active {
		box-shadow: 0px 0px 0 #1c1c1c;
	}

	.minimal-back-btn:hover {
		transform: translate(-3px, -3px);
		box-shadow: 7px 7px 0 var(--color-3);
		background: var(--color-4); /* Green pop on hover */
	}

	.minimal-back-btn:active {
		transform: translate(2px, 2px);
		box-shadow: 0px 0px 0 var(--color-3);
	}

	.minimal-back-btn svg {
		width: 20px;
		height: 20px;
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

	.depth-carousel-wrapper {
		width: 100%;
		max-width: 1400px;
		height: 840px; /* 2x size for PC */
		margin: 1.5rem auto 0;
		position: relative;
		overflow: visible; /* Prevent shadow clipping */
		display: flex;
		align-items: center;
		justify-content: center;
		scrollbar-width: none;
		-ms-overflow-style: none;
	}

	.depth-carousel-wrapper::-webkit-scrollbar {
		display: none;
	}

	@media (max-width: 1024px) {
		.depth-carousel-wrapper {
			height: 720px;
		}
	}

	@media (max-width: 768px) {
		.depth-carousel-wrapper {
			height: 580px;
		}
	}

	@media (max-width: 480px) {
		.depth-carousel-wrapper {
			height: 480px; /* Optimal for phone inspect viewing */
		}
	}

	/* Video Thumbnails Section */
	.video-thumbnails-section {
		position: relative;
		z-index: 50;
		max-width: 1400px;
		margin: 4rem auto 0;
		padding: 0 1rem;
		width: 100%;
		pointer-events: auto;
	}

	.thumbnails-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1.25rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.12);
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.thumbnails-title-group {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.thumbnails-heading {
		font-family: var(--font-primary, sans-serif);
		font-weight: 900;
		font-size: 1.05rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #fff;
		margin: 0;
	}

	.counter-badge {
		font-size: 0.75rem;
		font-weight: 800;
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		background: rgba(107, 218, 201, 0.15);
		border: 1px solid rgba(107, 218, 201, 0.4);
		color: #6bdac9;
		font-family: monospace;
	}

	.thumbnails-controls {
		display: flex;
		align-items: center;
		gap: 1.25rem;
	}

	.thumbnails-hint {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.5);
		margin: 0;
		font-weight: 500;
	}

	.thumbnails-arrows {
		display: flex;
		gap: 0.5rem;
	}

	.thumb-arrow-btn {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		border: 1px solid rgba(255, 255, 255, 0.2);
		background: rgba(255, 255, 255, 0.08);
		color: #fff;
		display: grid;
		place-items: center;
		cursor: pointer;
		font-size: 0.9rem;
		transition: all 0.2s ease;
	}

	.thumb-arrow-btn:hover {
		background: #6bdac9;
		color: #0b0d12;
		border-color: #6bdac9;
	}

	.thumbnails-track-wrap {
		width: 100%;
		overflow-x: auto;
		overflow-y: hidden;
		padding: 0.75rem 0 1.5rem;
		scrollbar-width: thin;
		scrollbar-color: rgba(107, 218, 201, 0.35) rgba(255, 255, 255, 0.05);
		cursor: grab;
		user-select: none;
		-webkit-user-select: none;
		touch-action: pan-y;
	}

	.thumbnails-track-wrap.is-dragging {
		cursor: grabbing;
		scroll-behavior: auto;
	}

	.thumbnails-track-wrap::-webkit-scrollbar {
		height: 6px;
	}

	.thumbnails-track-wrap::-webkit-scrollbar-track {
		background: rgba(255, 255, 255, 0.05);
		border-radius: 999px;
	}

	.thumbnails-track-wrap::-webkit-scrollbar-thumb {
		background: rgba(107, 218, 201, 0.35);
		border-radius: 999px;
	}

	.thumbnails-track-wrap::-webkit-scrollbar-thumb:hover {
		background: #6bdac9;
	}

	.thumbnails-track {
		display: flex;
		gap: 1.25rem;
		width: max-content;
		padding: 0 0.25rem;
	}

	.thumbnail-card {
		width: 190px;
		display: flex;
		flex-direction: column;
		background: rgba(20, 24, 33, 0.85);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 12px;
		overflow: hidden;
		cursor: pointer;
		text-align: left;
		padding: 0;
		transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
		position: relative;
		user-select: none;
		-webkit-user-select: none;
	}

	.thumbnail-card * {
		pointer-events: none; /* Crucial: stops image dragstart from canceling clicks */
	}

	.thumbnail-card:hover {
		transform: translateY(-4px);
		border-color: rgba(107, 218, 201, 0.5);
		box-shadow: 0 12px 24px -6px rgba(0, 0, 0, 0.5);
	}

	.thumbnail-card.is-active {
		border-color: #6bdac9;
		box-shadow:
			0 0 0 2px rgba(107, 218, 201, 0.5),
			0 16px 32px -8px rgba(0, 0, 0, 0.7);
		transform: translateY(-6px);
		background: rgba(28, 35, 48, 0.95);
	}

	.thumbnail-preview {
		width: 100%;
		height: 110px;
		position: relative;
		overflow: hidden;
		background: #000;
	}

	.thumbnail-preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.4s ease;
		-webkit-user-drag: none;
	}

	.thumbnail-card:hover .thumbnail-preview img {
		transform: scale(1.08);
	}

	.thumbnail-play-icon {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: rgba(0, 0, 0, 0.35);
		color: #fff;
		opacity: 0.8;
		transition: all 0.2s ease;
	}

	.thumbnail-card:hover .thumbnail-play-icon,
	.thumbnail-card.is-active .thumbnail-play-icon {
		opacity: 1;
		color: #6bdac9;
		background: rgba(0, 0, 0, 0.2);
	}

	.thumbnail-duration {
		position: absolute;
		bottom: 6px;
		right: 6px;
		background: rgba(0, 0, 0, 0.8);
		color: #fff;
		font-size: 0.65rem;
		font-weight: 700;
		padding: 2px 5px;
		border-radius: 4px;
		font-family: monospace;
	}

	.thumbnail-meta {
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.thumbnail-num {
		font-size: 0.65rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		color: #6bdac9;
	}

	.thumbnail-name {
		font-size: 0.82rem;
		font-weight: 700;
		color: #fff;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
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
			flex-direction: column;
			gap: 3rem;
			padding: 2rem;
		}
		.stat-card {
			padding: 0;
			min-height: auto;
		}
		.val {
			font-size: 2rem;
		}
		.label {
			font-size: 0.6rem;
		}
	}
</style>
