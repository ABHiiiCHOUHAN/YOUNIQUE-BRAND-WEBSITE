<script>
	const CAMERAS = [
		{
			code: 'CAM 01',
			name: 'HERO',
			spec: '50MM • F/2.8 • CYCLES',
			url: '/assets/work/models/1.jpg'
		},
		{
			code: 'CAM 02',
			name: 'WIREFRAME',
			spec: '35MM • TOPOLOGY',
			url: '/assets/work/models/2.jpg'
		},
		{
			code: 'CAM 03',
			name: 'LIGHTING RIG',
			spec: '85MM • 3-PT STUDIO',
			url: '/assets/work/models/3.jpg'
		},
		{
			code: 'CAM 04',
			name: 'TEXTURE MAP',
			spec: '4K • PBR ROUGHNESS',
			url: '/assets/work/models/cover.jpg'
		}
	];

	let activeCamIdx = $state(0);
	let loupeEnabled = $state(false);
	let isHoveringViewport = $state(false);
	let flashActive = $state(false);

	// Normalized cursor coordinates for loupe + live X/Y/Z gizmo
	let normX = $state(0.5);
	let normY = $state(0.5);
	let pxX = $state(0);
	let pxY = $state(0);
	let vpWidth = $state(1);
	let vpHeight = $state(1);

	let activeCam = $derived(CAMERAS[activeCamIdx]);
	let coordX = $derived(((normX - 0.5) * 2).toFixed(2));
	let coordY = $derived((-(normY - 0.5) * 2).toFixed(2));
	let coordZ = $derived((1.0 + Math.hypot(normX - 0.5, normY - 0.5) * 0.45).toFixed(2));
	let gizmoRotX = $derived((normY - 0.5) * -28);
	let gizmoRotY = $derived((normX - 0.5) * 34);

	let flashTimer = null;

	function selectCamera(idx) {
		if (idx === activeCamIdx) return;
		activeCamIdx = idx;
		flashActive = true;
		clearTimeout(flashTimer);
		flashTimer = setTimeout(() => {
			flashActive = false;
		}, 220);
	}

	function handleViewportMove(e) {
		const rect = e.currentTarget.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		vpWidth = rect.width;
		vpHeight = rect.height;
		pxX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
		pxY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
		normX = pxX / rect.width;
		normY = pxY / rect.height;
	}
</script>

<section class="mv-section" aria-label="3D Studio Viewport">
	<!-- Section Header -->
	<div class="mv-header">
		<h2 class="mv-heading">STUDIO VIEWPORT // CGI</h2>
		<p class="mv-lead">
			Physically based shaders, studio light rigs, and high-poly geometry inspected at 1:1 scale.
		</p>
	</div>

	<div class="mv-split-grid">
		<!-- Left: Main Sharp-Framed Viewport -->
		<div class="mv-main-col">
			<div class="mv-frame">
				<!-- Top CAD Toolbar -->
				<div class="mv-toolbar">
					<div class="mv-toolbar-left">
						<span class="mv-mono-muted">PERSP // VIEWPORT</span>
						<span class="mv-cam-badge">{activeCam.code} // {activeCam.name}</span>
					</div>

					<button
						type="button"
						class="mv-loupe-btn {loupeEnabled ? 'is-active' : ''}"
						onclick={() => (loupeEnabled = !loupeEnabled)}
						aria-pressed={loupeEnabled}
					>
						{loupeEnabled ? '2X LOUPE: ON' : '2X LOUPE'}
					</button>
				</div>

				<!-- Viewport Stage -->
				<div
					class="mv-stage"
					class:has-loupe={loupeEnabled && isHoveringViewport}
					onpointerenter={() => (isHoveringViewport = true)}
					onpointerleave={() => (isHoveringViewport = false)}
					onpointermove={handleViewportMove}
					role="region"
					aria-label="Interactive 3D Render Viewport"
				>
					{#each CAMERAS as cam, idx}
						<img
							src={cam.url}
							alt="{cam.code} {cam.name}"
							class="mv-render-img {activeCamIdx === idx ? 'is-visible' : ''}"
							draggable="false"
						/>
					{/each}

					<!-- Subtle CAD Grid & Flash Snap -->
					<div class="mv-cad-overlay" aria-hidden="true"></div>
					{#if flashActive}
						<div class="mv-snap-flash" aria-hidden="true"></div>
					{/if}

					<!-- Interactive 2X Square Texture Loupe -->
					{#if loupeEnabled && isHoveringViewport}
						<div
							class="mv-loupe-lens"
							style="left: {pxX}px; top: {pxY}px; background-image: url('{activeCam.url}'); background-size: {vpWidth * 2.2}px {vpHeight * 2.2}px; background-position: {-pxX * 2.2 + 78}px {-pxY * 2.2 + 78}px;"
							aria-hidden="true"
						>
							<span class="loupe-cross-h"></span>
							<span class="loupe-cross-v"></span>
							<span class="loupe-tag">2.2X</span>
						</div>
					{/if}

					<!-- Bottom-Left Live Coordinates + 3-Axis Orientation Gizmo -->
					<div class="mv-gizmo-hud" aria-hidden="true">
						<svg
							viewBox="0 0 44 44"
							class="mv-gizmo-svg"
							style="transform: rotateX({gizmoRotX}deg) rotateY({gizmoRotY}deg);"
						>
							<!-- X Axis (Red) -->
							<line x1="22" y1="22" x2="38" y2="26" stroke="#ff4d4d" stroke-width="2" />
							<circle cx="38" cy="26" r="2.2" fill="#ff4d4d" />
							<!-- Y Axis (Green) -->
							<line x1="22" y1="22" x2="22" y2="6" stroke="#4ade80" stroke-width="2" />
							<circle cx="22" cy="6" r="2.2" fill="#4ade80" />
							<!-- Z Axis (Blue) -->
							<line x1="22" y1="22" x2="8" y2="31" stroke="#60a5fa" stroke-width="2" />
							<circle cx="8" cy="31" r="2.2" fill="#60a5fa" />
							<circle cx="22" cy="22" r="2.5" fill="#fffaf4" />
						</svg>

						<div class="mv-coords-readout">
							<span>X:{Number(coordX) >= 0 ? '+' : ''}{coordX}</span>
							<span>Y:{Number(coordY) >= 0 ? '+' : ''}{coordY}</span>
							<span>Z:{coordZ}</span>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Right: Vertical Stack of Camera Presets -->
		<div class="mv-side-col">
			<div class="mv-side-header">
				<span class="mv-mono-muted">CAMERA PRESETS</span>
				<span class="mv-mono-muted">0{activeCamIdx + 1} / 0{CAMERAS.length}</span>
			</div>

			<div class="mv-presets-stack">
				{#each CAMERAS as cam, idx}
					<button
						type="button"
						class="mv-preset-card {activeCamIdx === idx ? 'is-active' : ''}"
						onclick={() => selectCamera(idx)}
					>
						<div class="mv-preset-thumb">
							<img src={cam.url} alt={cam.name} loading="lazy" />
						</div>
						<div class="mv-preset-meta">
							<div class="mv-preset-code">{cam.code} // {cam.name}</div>
							<div class="mv-preset-spec">{cam.spec}</div>
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.mv-section {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
		padding: 0 2rem;
	}

	.mv-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid rgba(255, 250, 244, 0.22);
		margin-bottom: 2.25rem;
	}

	.mv-heading {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 900;
		letter-spacing: 0.2em;
		color: #fffaf4;
		opacity: 0.92;
	}

	.mv-lead {
		margin: 0;
		max-width: 48ch;
		font-size: 0.95rem;
		line-height: 1.55;
		font-weight: 500;
		color: #fffaf4;
		opacity: 0.78;
	}

	.mv-split-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.62fr);
		gap: 2rem;
		align-items: start;
	}

	@media (max-width: 960px) {
		.mv-split-grid {
			grid-template-columns: 1fr;
		}
	}

	.mv-main-col,
	.mv-side-col {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.mv-frame {
		border: 1px solid rgba(255, 250, 244, 0.26);
		border-radius: 0;
		background: #141414;
		display: flex;
		flex-direction: column;
	}

	.mv-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.7rem 1rem;
		border-bottom: 1px solid rgba(255, 250, 244, 0.24);
		background: #161616;
		flex-wrap: wrap;
	}

	.mv-toolbar-left {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		flex-wrap: wrap;
	}

	.mv-mono-muted {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: rgba(255, 250, 244, 0.68);
	}

	.mv-cam-badge {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		padding: 0.2rem 0.5rem;
		border: 1px solid rgba(255, 250, 244, 0.35);
		color: #fffaf4;
		background: #1c1c1c;
	}

	.mv-loupe-btn {
		padding: 0.35rem 0.7rem;
		border: 1px solid rgba(255, 250, 244, 0.35);
		border-radius: 0;
		background: transparent;
		color: #fffaf4;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		cursor: pointer;
		transition:
			transform 140ms ease,
			box-shadow 140ms ease,
			background-color 140ms ease,
			color 140ms ease;
	}

	.mv-loupe-btn:hover {
		border-color: #fffaf4;
	}

	.mv-loupe-btn.is-active {
		background: var(--service-accent, #f3ece1);
		color: var(--service-on-accent, #111111);
		border-color: #111111;
		box-shadow: 3px 3px 0 #000000;
		transform: translate(-1px, -1px);
	}

	.mv-stage {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 10;
		min-height: 360px;
		background: #0e0e10;
		overflow: hidden;
		user-select: none;
	}

	.mv-stage.has-loupe {
		cursor: crosshair;
	}

	.mv-render-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
		pointer-events: none;
	}

	.mv-render-img.is-visible {
		opacity: 1;
	}

	.mv-cad-overlay {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(rgba(255, 250, 244, 0.05) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255, 250, 244, 0.05) 1px, transparent 1px);
		background-size: 48px 48px;
		pointer-events: none;
	}

	.mv-snap-flash {
		position: absolute;
		inset: 0;
		background: rgba(255, 250, 244, 0.16);
		pointer-events: none;
		animation: snapFade 220ms ease-out forwards;
	}

	@keyframes snapFade {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	/* 2X Square Texture Loupe */
	.mv-loupe-lens {
		position: absolute;
		width: 156px;
		height: 156px;
		transform: translate(-50%, -50%);
		border: 2px solid var(--service-accent, #f3ece1);
		box-shadow: 5px 5px 0 #000000;
		background-repeat: no-repeat;
		pointer-events: none;
		z-index: 15;
	}

	.loupe-cross-h,
	.loupe-cross-v {
		position: absolute;
		background: rgba(255, 250, 244, 0.55);
	}

	.loupe-cross-h {
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
	}

	.loupe-cross-v {
		top: 0;
		bottom: 0;
		left: 50%;
		width: 1px;
	}

	.loupe-tag {
		position: absolute;
		top: 4px;
		left: 4px;
		padding: 0.12rem 0.35rem;
		background: #111111;
		color: #fffaf4;
		font-family: ui-monospace, monospace;
		font-size: 0.56rem;
		font-weight: 800;
	}

	/* Bottom-Left Gizmo + Coordinates */
	.mv-gizmo-hud {
		position: absolute;
		left: 0.85rem;
		bottom: 0.85rem;
		z-index: 10;
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.45rem 0.65rem;
		background: rgba(16, 16, 18, 0.88);
		border: 1px solid rgba(255, 250, 244, 0.28);
		pointer-events: none;
	}

	.mv-gizmo-svg {
		width: 34px;
		height: 34px;
		transition: transform 80ms linear;
	}

	.mv-coords-readout {
		display: flex;
		gap: 0.55rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		color: #fffaf4;
		letter-spacing: 0.04em;
	}

	/* Right Column: Camera Presets */
	.mv-side-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 0.85rem;
		border-bottom: 1px solid rgba(255, 250, 244, 0.22);
		margin-bottom: 1rem;
	}

	.mv-presets-stack {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mv-preset-card {
		display: grid;
		grid-template-columns: 92px 1fr;
		align-items: stretch;
		padding: 0;
		border: 1px solid rgba(255, 250, 244, 0.24);
		border-radius: 0;
		background: #161616;
		color: #fffaf4;
		text-align: left;
		cursor: pointer;
		transition:
			transform 140ms ease,
			box-shadow 140ms ease,
			border-color 140ms ease,
			background-color 140ms ease,
			color 140ms ease;
	}

	.mv-preset-card:hover {
		border-color: rgba(255, 250, 244, 0.65);
		transform: translate(-2px, -2px);
		box-shadow: 4px 4px 0 #000000;
	}

	.mv-preset-card.is-active {
		background: var(--service-accent, #f3ece1);
		color: var(--service-on-accent, #111111);
		border-color: #111111;
		transform: translate(-2px, -2px);
		box-shadow: 4px 4px 0 #000000;
	}

	.mv-preset-thumb {
		width: 92px;
		height: 68px;
		border-right: 1px solid rgba(255, 250, 244, 0.2);
		overflow: hidden;
		background: #0e0e10;
	}

	.mv-preset-card.is-active .mv-preset-thumb {
		border-right-color: #111111;
	}

	.mv-preset-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.mv-preset-meta {
		padding: 0.65rem 0.85rem;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 0.25rem;
		min-width: 0;
	}

	.mv-preset-code {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mv-preset-spec {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		opacity: 0.68;
	}

	@media (max-width: 768px) {
		.mv-section {
			padding: 0 1.25rem;
		}
		.mv-stage {
			min-height: 240px;
		}
	}
</style>
