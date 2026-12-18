<script>
	import { onMount, onDestroy } from 'svelte';

	const EXPERIENCES = [
		{
			id: 'ux-flow',
			title: 'KINETIC STUDIO OS',
			tag: 'WEBGL / SVELTEKIT',
			url: 'younique.design/studio-os',
			image: '/assets/work/digital/1.jpg',
			accent: '#2563eb',
			bgTint: '#111a2e',
			metric: '1.1s LCP • 60 FPS',
			stack: 'SVELTE 5 + THREE.JS',
			floatingBadge: 'LIVE MOTION ENGINE'
		},
		{
			id: 'mobile-ui',
			title: 'TACTILE COMMERCE',
			tag: 'MOBILE-FIRST / PWA',
			url: 'younique.design/commerce',
			image: '/assets/work/digital/2.jpg',
			accent: '#ff5500',
			bgTint: '#26140d',
			metric: '+42% CONVERSION',
			stack: 'EDGE SSR + GESTURE UI',
			floatingBadge: 'CHECKOUT 0.4s'
		},
		{
			id: 'design-system',
			title: 'SWISS TOKEN GRID',
			tag: 'DESIGN SYSTEM',
			url: 'younique.design/tokens',
			image: '/assets/work/digital/3.jpg',
			accent: '#fdd803',
			bgTint: '#1f1c0e',
			metric: '128 COMPONENTS',
			stack: 'CSS VARS + A11Y AAA',
			floatingBadge: 'ZERO RUNTIME CSS'
		},
		{
			id: 'ecosystem',
			title: 'DIGITAL ECOSYSTEM',
			tag: 'FULL-STACK PLATFORM',
			url: 'younique.design/ecosystem',
			image: '/assets/work/digital/cover.jpg',
			accent: '#10b981',
			bgTint: '#0e221b',
			metric: '99.2% UPTIME',
			stack: 'SVELTEKIT + API MESH',
			floatingBadge: 'GLOBAL EDGE'
		}
	];

	let selectedIndex = $state(0);
	let deviceMode = $state('desktop'); // 'desktop' | 'mobile'
	let zoom = $state(1);
	let explodeDepth = $state(0.35); // 0 to 1 3D layer separation

	// Interactive 3D tilt state
	let targetRotX = 8;
	let targetRotY = -10;
	let currentRotX = $state(8);
	let currentRotY = $state(-10);
	let sheenX = $state(50);
	let sheenY = $state(35);

	let isDragging = $state(false);
	let controlsVisible = $state(false);
	let controlsHovering = $state(false);
	let idleTimer = null;

	function wakeControls() {
		controlsVisible = true;
		if (idleTimer) clearTimeout(idleTimer);
		idleTimer = setTimeout(() => {
			if (!controlsHovering && !isDragging) {
				controlsVisible = false;
			}
		}, 1800);
	}
	let startX = 0;
	let startY = 0;
	let startRotX = 8;
	let startRotY = -10;
	let stageRef = $state(null);
	let rafId = null;

	let activeItem = $derived(EXPERIENCES[selectedIndex]);

	function tick() {
		currentRotX += (targetRotX - currentRotX) * 0.14;
		currentRotY += (targetRotY - currentRotY) * 0.14;
		rafId = requestAnimationFrame(tick);
	}

	onMount(() => {
		rafId = requestAnimationFrame(tick);
	});

	onDestroy(() => {
		if (rafId) cancelAnimationFrame(rafId);
		if (idleTimer) clearTimeout(idleTimer);
	});

	function selectExperience(idx) {
		selectedIndex = idx;
		zoom = 1;
		targetRotX = 8;
		targetRotY = -10;
	}

	function stepZoom(delta) {
		zoom = Math.max(0.75, Math.min(1.45, +(zoom + delta).toFixed(2)));
	}

	function resetStage() {
		zoom = 1;
		explodeDepth = 0.35;
		targetRotX = 8;
		targetRotY = -10;
		sheenX = 50;
		sheenY = 35;
	}

	function handlePointerDown(e) {
		wakeControls();
		if (typeof window !== 'undefined' && window.innerWidth <= 768 && !e.target?.closest?.('.device-rig')) {
			return;
		}
		isDragging = true;
		startX = e.clientX;
		startY = e.clientY;
		startRotX = targetRotX;
		startRotY = targetRotY;
		stageRef?.setPointerCapture?.(e.pointerId);
	}

	function handlePointerMove(e) {
		wakeControls();
		if (stageRef) {
			const rect = stageRef.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) {
				sheenX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
				sheenY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
			}
		}

		if (!isDragging) return;
		const dx = e.clientX - startX;
		const dy = e.clientY - startY;
		targetRotY = Math.max(-34, Math.min(34, startRotY + dx * 0.22));
		targetRotX = Math.max(-26, Math.min(26, startRotX - dy * 0.22));
	}

	function handlePointerUp(e) {
		if (!isDragging) return;
		isDragging = false;
		stageRef?.releasePointerCapture?.(e.pointerId);
	}
</script>

<div class="digital-studio">
	<!-- Left Column: Open 3D Interactive Stage + Minimal Controls -->
	<div class="digital-stage-col">
		<div
			bind:this={stageRef}
			class="digital-stage"
			class:is-dragging={isDragging}
			style="--stage-accent: {activeItem.accent};"
			role="region"
			aria-label="Interactive 3D Website Viewport"
			onpointerdown={handlePointerDown}
			onpointermove={handlePointerMove}
			onpointerup={handlePointerUp}
			onpointercancel={handlePointerUp}
		>
			<!-- 3D Perspective Assembly -->
			<div
				class="device-rig"
				class:is-mobile={deviceMode === 'mobile'}
				style="transform: scale({zoom}) rotateX({currentRotX}deg) rotateY({currentRotY}deg);"
			>
				<!-- Layer 0 (Back): Subtle Blueprint Depth Plane -->
				<div
					class="layer-blueprint"
					style="transform: translateZ({-70 * explodeDepth}px);"
					aria-hidden="true"
				></div>

				<!-- Layer 1 (Core): Clean Viewport Frame -->
				<div class="layer-device-frame">
					<div class="frame-viewport">
						<img
							src={activeItem.image}
							alt={activeItem.title}
							class="viewport-img"
							draggable="false"
						/>
						<!-- Cursor-reactive glass sheen -->
						<div
							class="viewport-sheen"
							style="background: radial-gradient(circle at {sheenX}% {sheenY}%, rgba(255,255,255,0.22) 0%, transparent 58%);"
							aria-hidden="true"
						></div>
					</div>
				</div>
			</div>

			<!-- Auto-Hiding Vertical Analogue Faders beside the 3D element -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="digital-control-bar"
				class:is-visible={controlsVisible || controlsHovering}
				onpointerdown={(e) => {
					e.stopPropagation();
					wakeControls();
				}}
				ontouchstart={(e) => {
					e.stopPropagation();
					wakeControls();
				}}
				ontouchmove={(e) => {
					e.stopPropagation();
				}}
				onpointerenter={() => {
					controlsHovering = true;
					wakeControls();
				}}
				onpointerleave={() => {
					controlsHovering = false;
					wakeControls();
				}}
			>
				<div class="fader-unit">
					<span class="ctrl-readout">{Math.round(zoom * 100)}%</span>
					<div class="fader-slot">
						<input
							class="fader-input"
							type="range"
							min="0.75"
							max="1.45"
							step="0.05"
							bind:value={zoom}
							aria-label="Zoom viewport"
						/>
					</div>
					<span class="ctrl-label">ZOOM</span>
				</div>
			</div>
		</div>
	</div>

	<!-- Right Column: Minimal Switcher + Image-Only Contact Sheet + Vertical Faders -->
	<div class="digital-side-panel">
		<div class="digital-toolbar">
			<span class="digital-counter">
				{String(selectedIndex + 1).padStart(2, '0')} / {String(EXPERIENCES.length).padStart(2, '0')}
			</span>
			<div class="digital-nav">
				<button
					type="button"
					class="square-nav-btn"
					onclick={() =>
						selectExperience((selectedIndex - 1 + EXPERIENCES.length) % EXPERIENCES.length)}
					aria-label="Previous Experience"
				>
					←
				</button>
				<button
					type="button"
					class="square-nav-btn"
					onclick={() => selectExperience((selectedIndex + 1) % EXPERIENCES.length)}
					aria-label="Next Experience"
				>
					→
				</button>
			</div>
		</div>

		<div class="viewport-switch" role="group" aria-label="Device Viewport Mode">
			<button
				type="button"
				class="vp-btn {deviceMode === 'desktop' ? 'is-active' : ''}"
				onclick={() => (deviceMode = 'desktop')}
			>
				DESKTOP
			</button>
			<button
				type="button"
				class="vp-btn {deviceMode === 'mobile' ? 'is-active' : ''}"
				onclick={() => (deviceMode = 'mobile')}
			>
				MOBILE
			</button>
		</div>

		<div class="digital-thumbs-grid">
			{#each EXPERIENCES as item, idx}
				<button
					type="button"
					class="digital-thumb-card {selectedIndex === idx ? 'is-selected' : ''}"
					onclick={() => selectExperience(idx)}
					aria-label={item.title}
				>
					<div class="thumb-preview">
						<img src={item.image} alt={item.title} />
					</div>
				</button>
			{/each}
		</div>
	</div>
</div>

<style>
	.digital-studio {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.68fr);
		gap: 2.25rem;
		align-items: start;
	}

	@media (max-width: 960px) {
		.digital-studio {
			grid-template-columns: 1fr;
		}
	}

	.digital-stage-col {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.digital-stage {
		position: relative;
		width: 100%;
		height: 540px;
		border: none;
		background: transparent;
		overflow: visible;
		display: flex;
		align-items: center;
		justify-content: center;
		perspective: 1300px;
		cursor: grab;
		user-select: none;
		touch-action: none;
	}

	.digital-stage.is-dragging {
		cursor: grabbing;
	}

	.device-rig {
		position: relative;
		width: min(88%, 620px);
		aspect-ratio: 16 / 10;
		transform-style: preserve-3d;
		transition:
			width 0.55s cubic-bezier(0.22, 1, 0.36, 1),
			aspect-ratio 0.55s cubic-bezier(0.22, 1, 0.36, 1);
		will-change: transform;
	}

	.device-rig.is-mobile {
		width: min(54%, 260px);
		aspect-ratio: 9 / 16.5;
	}

	/* Layer 0: Subtle Blueprint Backplane */
	.layer-blueprint {
		position: absolute;
		inset: -12px;
		border: 1px dashed rgba(83, 117, 209, 0.45);
		background: rgba(83, 117, 209, 0.06);
		pointer-events: none;
	}

	/* Layer 1: Clean Frame */
	.layer-device-frame {
		position: relative;
		width: 100%;
		height: 100%;
		background: #141414;
		border: none;
		box-shadow: 0 28px 60px rgba(0, 0, 0, 0.32);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		transform: translateZ(0px);
	}

	.frame-viewport {
		position: relative;
		flex: 1;
		width: 100%;
		overflow: hidden;
		background: #0d0d0d;
	}

	.viewport-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		pointer-events: none;
	}

	.viewport-sheen {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	/* Auto-Hiding Vertical Analogue Fader near 3D element */
	.digital-control-bar {
		position: absolute;
		right: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.5rem;
		background: transparent;
		color: var(--text-dark, #1c1c1c);
		border: none;
		opacity: 0;
		pointer-events: none;
		touch-action: none;
		transition: opacity 0.28s ease;
	}

	:global(.dark) .digital-control-bar {
		color: #fffaf4;
	}

	.digital-control-bar.is-visible {
		opacity: 1;
		pointer-events: auto;
	}

	.fader-unit {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.fader-slot {
		position: relative;
		width: 28px;
		height: 76px;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: none;
	}

	.fader-input {
		appearance: none;
		width: 72px;
		height: 4px;
		transform: rotate(-90deg);
		background: rgba(83, 117, 209, 0.35);
		border-radius: 0;
		outline: none;
		cursor: ns-resize;
		touch-action: none;
	}

	.fader-input::-webkit-slider-thumb {
		appearance: none;
		width: 12px;
		height: 20px;
		background: var(--service-accent, #4768c4);
		border: 1.5px solid currentColor;
		border-radius: 1px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
		cursor: ns-resize;
	}

	.fader-input::-moz-range-thumb {
		width: 12px;
		height: 20px;
		background: var(--service-accent, #4768c4);
		border: 1.5px solid currentColor;
		border-radius: 1px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
		cursor: ns-resize;
	}

	.ctrl-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		opacity: 0.65;
		white-space: nowrap;
	}

	.ctrl-readout {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		opacity: 0.8;
		text-align: center;
	}

	/* Right Column */
	.digital-side-panel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
	}

	.digital-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.digital-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		opacity: 0.7;
	}

	.digital-nav {
		display: flex;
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
		color: var(--service-ink, #5375d1);
	}

	.viewport-switch {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.4rem;
	}

	.vp-btn {
		padding: 0.55rem 0.9rem;
		border: none;
		background: rgba(83, 117, 209, 0.14);
		color: var(--text-dark, #1c1c1c);
		opacity: 0.78;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease;
	}

	:global(.dark) .vp-btn {
		color: #fffaf4;
	}

	.vp-btn.is-active {
		background: var(--service-accent, #5375d1);
		color: var(--service-on-accent, #ffffff);
		opacity: 1;
	}

	.digital-thumbs-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.digital-thumb-card {
		padding: 0;
		border: none;
		background: transparent;
		opacity: 0.58;
		cursor: pointer;
		overflow: hidden;
		transition:
			opacity 150ms ease,
			transform 150ms ease;
	}

	.digital-thumb-card:hover {
		opacity: 0.9;
	}

	.digital-thumb-card.is-selected {
		opacity: 1;
		outline: 2px solid var(--service-accent, #5375d1);
		outline-offset: -2px;
	}

	.thumb-preview {
		aspect-ratio: 16 / 10;
		width: 100%;
		overflow: hidden;
	}

	.thumb-preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	@media (max-width: 768px) {
		.digital-stage {
			height: auto;
			min-height: 290px;
			padding: 1.5rem 0;
			touch-action: pan-y;
		}

		.device-rig {
			width: 82%;
			touch-action: none;
		}

		.device-rig.is-mobile {
			width: 54%;
		}
	}
</style>
