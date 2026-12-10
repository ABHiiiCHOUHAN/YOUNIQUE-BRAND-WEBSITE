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
		isDragging = true;
		startX = e.clientX;
		startY = e.clientY;
		startRotX = targetRotX;
		startRotY = targetRotY;
		stageRef?.setPointerCapture?.(e.pointerId);
	}

	function handlePointerMove(e) {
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
	<!-- Left Column: Interactive 3D Spatial Stage + Controls -->
	<div class="digital-stage-col">
		<div
			bind:this={stageRef}
			class="digital-stage"
			class:is-dragging={isDragging}
			style="background-color: {activeItem.bgTint}; --stage-accent: {activeItem.accent};"
			role="region"
			aria-label="Interactive 3D Website Viewport"
			onpointerdown={handlePointerDown}
			onpointermove={handlePointerMove}
			onpointerup={handlePointerUp}
			onpointercancel={handlePointerUp}
		>
			<!-- Subtle architectural grid backdrop -->
			<div class="stage-bg-grid" aria-hidden="true"></div>

			<!-- 3D Perspective Assembly -->
			<div
				class="device-rig"
				class:is-mobile={deviceMode === 'mobile'}
				style="transform: scale({zoom}) rotateX({currentRotX}deg) rotateY({currentRotY}deg);"
			>
				<!-- Layer 0 (Back): Blueprint Wireframe Plane -->
				<div
					class="layer-blueprint"
					style="transform: translateZ({-70 * explodeDepth}px);"
					aria-hidden="true"
				>
					<div class="blueprint-cols">
						{#each Array(deviceMode === 'mobile' ? 4 : 8) as _}
							<div class="bp-col"></div>
						{/each}
					</div>
					<span class="bp-tag">
						{deviceMode === 'mobile' ? '4-COL / 390PX' : '12-COL / 1440PX'}
					</span>
				</div>

				<!-- Layer 1 (Core): Physical Viewport Frame -->
				<div class="layer-device-frame">
					<div class="frame-chrome">
						<div class="chrome-dots" aria-hidden="true">
							<span></span><span></span><span></span>
						</div>
						<div class="chrome-url">{activeItem.url}</div>
						<div class="chrome-mode">{deviceMode.toUpperCase()}</div>
					</div>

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

				<!-- Layer 2 (Front): Floating Kinetic UI Tokens -->
				<div
					class="layer-floating-ui"
					style="transform: translateZ({64 * explodeDepth}px);"
					aria-hidden="true"
				>
					<div class="float-pill float-top-left">
						<span class="pulse-dot"></span>
						<span>{activeItem.floatingBadge}</span>
					</div>
					<div class="float-card float-bottom-right">
						<span class="float-label">TELEMETRY</span>
						<span class="float-value">{activeItem.metric}</span>
					</div>
				</div>
			</div>

			<div class="stage-hint">
				<span>DRAG TO ORBIT 3D</span>
			</div>
		</div>

		<!-- Tactile Control Bar (Zoom + Layer Explode + Reset) -->
		<div class="digital-control-bar">
			<div class="ctrl-group">
				<span class="ctrl-label">ZOOM</span>
				<button
					type="button"
					class="ctrl-step-btn"
					onclick={() => stepZoom(-0.1)}
					aria-label="Zoom out"
				>
					-
				</button>
				<input
					class="ctrl-slider"
					type="range"
					min="0.75"
					max="1.45"
					step="0.05"
					bind:value={zoom}
					aria-label="Zoom viewport"
				/>
				<button
					type="button"
					class="ctrl-step-btn"
					onclick={() => stepZoom(0.1)}
					aria-label="Zoom in"
				>
					+
				</button>
				<span class="ctrl-readout">{Math.round(zoom * 100)}%</span>
			</div>

			<div class="ctrl-divider" aria-hidden="true"></div>

			<div class="ctrl-group">
				<span class="ctrl-label">3D LAYERS</span>
				<input
					class="ctrl-slider"
					type="range"
					min="0"
					max="1"
					step="0.05"
					bind:value={explodeDepth}
					aria-label="3D layer separation depth"
				/>
				<span class="ctrl-readout">{Math.round(explodeDepth * 100)}%</span>
			</div>

			<button type="button" class="ctrl-reset-btn" onclick={resetStage}>RESET</button>
		</div>
	</div>

	<!-- Right Column: Viewport Switcher + Telemetry + Clean Contact Sheet -->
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

		<!-- Viewport Morph Switcher -->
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

		<!-- Active Project Telemetry -->
		<div class="telemetry-card">
			<div class="telemetry-top">
				<span class="telemetry-tag">{activeItem.tag}</span>
				<span class="telemetry-stack">{activeItem.stack}</span>
			</div>
			<h3 class="telemetry-title">{activeItem.title}</h3>
			<div class="telemetry-metric">{activeItem.metric}</div>
		</div>

		<!-- Clean Visual Contact Sheet -->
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
		height: 580px;
		border: 2px solid rgba(255, 250, 244, 0.22);
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		perspective: 1300px;
		cursor: grab;
		user-select: none;
		touch-action: none;
		transition: background-color 0.6s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.digital-stage.is-dragging {
		cursor: grabbing;
	}

	.stage-bg-grid {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(rgba(255, 250, 244, 0.05) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255, 250, 244, 0.05) 1px, transparent 1px);
		background-size: 36px 36px;
		pointer-events: none;
	}

	.device-rig {
		position: relative;
		width: min(82%, 590px);
		aspect-ratio: 16 / 10;
		transform-style: preserve-3d;
		transition:
			width 0.55s cubic-bezier(0.22, 1, 0.36, 1),
			aspect-ratio 0.55s cubic-bezier(0.22, 1, 0.36, 1);
		will-change: transform;
	}

	.device-rig.is-mobile {
		width: min(52%, 250px);
		aspect-ratio: 9 / 16.5;
	}

	/* Layer 0: Blueprint */
	.layer-blueprint {
		position: absolute;
		inset: -14px;
		border: 1.5px dashed rgba(255, 250, 244, 0.28);
		background: rgba(10, 10, 10, 0.35);
		pointer-events: none;
		display: flex;
		padding: 10px;
	}

	.blueprint-cols {
		display: flex;
		gap: 8px;
		width: 100%;
		height: 100%;
	}

	.bp-col {
		flex: 1;
		border-left: 1px solid rgba(255, 250, 244, 0.08);
		border-right: 1px solid rgba(255, 250, 244, 0.08);
		background: rgba(255, 250, 244, 0.02);
	}

	.bp-tag {
		position: absolute;
		top: -22px;
		left: 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		color: rgba(255, 250, 244, 0.55);
	}

	/* Layer 1: Device Frame */
	.layer-device-frame {
		position: relative;
		width: 100%;
		height: 100%;
		background: #141414;
		border: 2px solid #fffaf4;
		box-shadow: 0 28px 60px rgba(0, 0, 0, 0.55);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		transform: translateZ(0px);
	}

	.frame-chrome {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
		padding: 0.5rem 0.75rem;
		background: #1b1b1b;
		border-bottom: 1.5px solid rgba(255, 250, 244, 0.2);
		flex-shrink: 0;
	}

	.chrome-dots {
		display: flex;
		gap: 0.32rem;
	}

	.chrome-dots span {
		width: 7px;
		height: 7px;
		background: rgba(255, 250, 244, 0.45);
	}

	.chrome-url {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		color: rgba(255, 250, 244, 0.78);
		letter-spacing: 0.04em;
	}

	.chrome-mode {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.6rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		padding: 0.15rem 0.4rem;
		background: var(--stage-accent, #fdd803);
		color: #111;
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

	/* Layer 2: Floating UI Tokens */
	.layer-floating-ui {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.float-pill {
		position: absolute;
		top: -14px;
		left: -18px;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.4rem 0.7rem;
		background: #141414;
		border: 1.5px solid #fffaf4;
		color: #fffaf4;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		box-shadow: 6px 6px 0 var(--stage-accent, #fdd803);
	}

	.pulse-dot {
		width: 7px;
		height: 7px;
		background: var(--stage-accent, #fdd803);
		border-radius: 50%;
	}

	.float-card {
		position: absolute;
		bottom: -16px;
		right: -18px;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.55rem 0.8rem;
		background: var(--stage-accent, #fdd803);
		color: #111;
		border: 1.5px solid #111;
		box-shadow: 6px 6px 0 #141414;
	}

	.float-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.56rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		opacity: 0.75;
	}

	.float-value {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.74rem;
		font-weight: 900;
		letter-spacing: 0.06em;
	}

	.stage-hint {
		position: absolute;
		bottom: 1rem;
		right: 1rem;
		z-index: 10;
		padding: 0.3rem 0.65rem;
		background: rgba(20, 20, 20, 0.85);
		color: rgba(255, 250, 244, 0.75);
		border: 1px solid rgba(255, 250, 244, 0.2);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		pointer-events: none;
	}

	/* Control Bar */
	.digital-control-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem;
		padding: 0.8rem 1rem;
		border: 2px solid rgba(255, 250, 244, 0.22);
		border-top: none;
		background: #141414;
	}

	.ctrl-group {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex: 1;
		min-width: 190px;
	}

	.ctrl-divider {
		width: 1px;
		height: 22px;
		background: rgba(255, 250, 244, 0.2);
	}

	.ctrl-label {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: rgba(255, 250, 244, 0.65);
		white-space: nowrap;
	}

	.ctrl-step-btn {
		width: 26px;
		height: 26px;
		border: 1.5px solid rgba(255, 250, 244, 0.28);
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

	.ctrl-step-btn:hover {
		background: var(--service-accent, #5375d1);
		color: var(--service-on-accent, #ffffff);
		border-color: var(--service-accent, #5375d1);
	}

	.ctrl-slider {
		flex: 1;
		min-width: 70px;
		accent-color: var(--service-accent, #5375d1);
		cursor: pointer;
	}

	.ctrl-readout {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		color: #fffaf4;
		min-width: 3.1ch;
		text-align: right;
	}

	.ctrl-reset-btn {
		padding: 0.38rem 0.75rem;
		border: 1.5px solid rgba(255, 250, 244, 0.28);
		background: transparent;
		color: #fffaf4;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}

	.ctrl-reset-btn:hover {
		background: #fffaf4;
		color: #111;
		border-color: #fffaf4;
	}

	/* Right Column */
	.digital-side-panel {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-width: 0;
	}

	.digital-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 0.85rem;
		border-bottom: 1.5px solid rgba(255, 250, 244, 0.16);
	}

	.digital-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		color: rgba(255, 250, 244, 0.75);
	}

	.digital-nav {
		display: flex;
		gap: 0.5rem;
	}

	.square-nav-btn {
		width: 38px;
		height: 38px;
		border: 1.5px solid rgba(255, 250, 244, 0.35);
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
		background: var(--service-accent, #5375d1);
		color: var(--service-on-accent, #ffffff);
		border-color: var(--service-accent, #5375d1);
	}

	.viewport-switch {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border: 2px solid rgba(255, 250, 244, 0.25);
	}

	.vp-btn {
		padding: 0.65rem 1rem;
		border: none;
		background: #141414;
		color: rgba(255, 250, 244, 0.65);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease;
	}

	.vp-btn + .vp-btn {
		border-left: 2px solid rgba(255, 250, 244, 0.25);
	}

	.vp-btn.is-active {
		background: var(--service-accent, #5375d1);
		color: var(--service-on-accent, #ffffff);
	}

	.telemetry-card {
		padding: 1rem 1.15rem;
		border: 2px solid rgba(255, 250, 244, 0.22);
		background: linear-gradient(
			180deg,
			var(--service-tint-dark, rgba(83, 117, 209, 0.14)) 0%,
			#141414 100%
		);
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.telemetry-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.telemetry-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: var(--service-ink-dark, #7d9bf0);
	}

	.telemetry-stack {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: rgba(255, 250, 244, 0.55);
	}

	.telemetry-title {
		margin: 0.1rem 0 0;
		font-size: 1.35rem;
		font-weight: 900;
		letter-spacing: 0.02em;
		color: #fffaf4;
	}

	.telemetry-metric {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		color: rgba(255, 250, 244, 0.78);
	}

	.digital-thumbs-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.9rem;
	}

	.digital-thumb-card {
		padding: 0;
		border: 2px solid rgba(255, 250, 244, 0.2);
		background: #141414;
		cursor: pointer;
		overflow: hidden;
		transition:
			border-color 150ms ease,
			transform 150ms ease;
	}

	.digital-thumb-card:hover {
		border-color: rgba(255, 250, 244, 0.6);
		transform: translateY(-2px);
	}

	.digital-thumb-card.is-selected {
		border-color: var(--service-accent, #5375d1);
		box-shadow: 0 0 0 1px var(--service-accent, #5375d1);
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
			height: 410px;
		}

		.device-rig {
			width: 86%;
		}

		.device-rig.is-mobile {
			width: 58%;
		}

		.ctrl-divider {
			display: none;
		}
	}
</style>
