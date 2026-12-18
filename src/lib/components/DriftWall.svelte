<script>
	import { onMount } from 'svelte';
	import { fade as fadeTransition } from 'svelte/transition';
	import { cubicOut, quintOut } from 'svelte/easing';

	let {
		items = [],
		columns = 4,
		tileWidth = 280,
		tileHeight = 220,
		perspective = 2400,
		depth = 130,
		parallax = 1,
		fade = 0.3,
		pauseOnHover = true,
		grayscale = true,
		turn = 0,
		tilt = 0,
		roll = 1,
		gap = 8,
		radius = 2,
		dim = 0.25,
		lift = 100
	} = $props();

	let stageEl = $state(null);
	let hoveredId = $state(null);
	let focusedItem = $state(null);
	let focusOrigin = $state({ dx: 0, dy: 0, sx: 0.38, sy: 0.38 });
	let isWallHovered = $state(false);
	let pointerX = $state(0);
	let pointerY = $state(0);
	let smoothX = $state(0);
	let smoothY = $state(0);
	let colOffsets = $state([0, 0, 0, 0]);
	let activeColumns = $state(4);
	let trackEls = [];

	// Build balanced repeating column lists so each column fills >2x screen height seamlessly
	let columnData = $derived.by(() => {
		const count = Math.max(1, activeColumns);
		const cols = Array.from({ length: count }, () => []);
		if (!items || items.length === 0) return cols;

		// Ensure at least 5 unique/cycled tiles per half-track so the loop is always taller than viewport
		const minPerCol = 5;
		const totalNeeded = count * minPerCol;
		for (let i = 0; i < totalNeeded; i++) {
			const item = items[i % items.length];
			cols[i % count].push({
				...item,
				uid: `${i % count}-${i}-${item.url}`
			});
		}
		return cols;
	});

	let lastPointerSample = 0;
	let enterTimer = null;
	let leaveTimer = null;

	function handlePointerMove(e) {
		if (!stageEl || !parallax) return;
		const now = performance.now();
		if (now - lastPointerSample < 48) return;
		const rect = stageEl.getBoundingClientRect();
		const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
		const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
		if (Math.hypot(nx - pointerX, ny - pointerY) < 0.025) return;
		lastPointerSample = now;
		pointerX = nx;
		pointerY = ny;
	}

	function handleTileEnter(tileKey) {
		if (leaveTimer) {
			clearTimeout(leaveTimer);
			leaveTimer = null;
		}
		if (hoveredId === tileKey) return;
		if (enterTimer) clearTimeout(enterTimer);
		const delay = hoveredId ? 35 : 55;
		enterTimer = setTimeout(() => {
			hoveredId = tileKey;
			enterTimer = null;
		}, delay);
	}

	function handleTileLeave(tileKey) {
		if (enterTimer) {
			clearTimeout(enterTimer);
			enterTimer = null;
		}
		if (hoveredId === tileKey) {
			if (leaveTimer) clearTimeout(leaveTimer);
			leaveTimer = setTimeout(() => {
				if (hoveredId === tileKey) hoveredId = null;
				leaveTimer = null;
			}, 140);
		}
	}

	function handlePointerLeave() {
		if (enterTimer) {
			clearTimeout(enterTimer);
			enterTimer = null;
		}
		if (leaveTimer) {
			clearTimeout(leaveTimer);
			leaveTimer = null;
		}
		isWallHovered = false;
		hoveredId = null;
		pointerX = 0;
		pointerY = 0;
	}

	onMount(() => {
		const updateCols = () => {
			const w = window.innerWidth;
			if (w <= 600) activeColumns = Math.min(columns, 2);
			else if (w <= 960) activeColumns = Math.min(columns, 3);
			else activeColumns = columns;
		};
		updateCols();
		window.addEventListener('resize', updateCols);

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let rafId = 0;
		let lastTime = performance.now();
		const offsets = new Array(Math.max(columns, 6)).fill(0);
		const speeds = [28, -24, 32, -26, 30, -22];

		const tick = (now) => {
			const dt = Math.min(0.05, (now - lastTime) / 1000);
			lastTime = now;

			// Smooth pointer parallax damping
			const dx = pointerX - smoothX;
			const dy = pointerY - smoothY;
			if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
				smoothX += dx * 0.045;
				smoothY += dy * 0.045;
			} else if (smoothX !== pointerX || smoothY !== pointerY) {
				smoothX = pointerX;
				smoothY = pointerY;
			}

			if (!reducedMotion && !(pauseOnHover && isWallHovered) && !focusedItem) {
				for (let c = 0; c < activeColumns; c++) {
					const el = trackEls[c];
					if (!el) continue;
					const halfHeight = el.scrollHeight / 2;
					if (halfHeight <= 0) continue;

					offsets[c] += speeds[c % speeds.length] * dt;
					if (offsets[c] >= halfHeight) offsets[c] -= halfHeight;
					if (offsets[c] < 0) offsets[c] += halfHeight;
				}
				colOffsets = offsets.slice(0, activeColumns);
			}

			rafId = requestAnimationFrame(tick);
		};

		rafId = requestAnimationFrame(tick);

		return () => {
			if (enterTimer) clearTimeout(enterTimer);
			if (leaveTimer) clearTimeout(leaveTimer);
			cancelAnimationFrame(rafId);
			window.removeEventListener('resize', updateCols);
		};
	});
	function handleKeydown(e) {
		if (e.key === 'Escape' && focusedItem) {
			focusedItem = null;
		}
	}

	function openFocus(item, e) {
		const rect = e?.currentTarget?.getBoundingClientRect?.();
		if (rect) {
			const cx = window.innerWidth / 2;
			const cy = window.innerHeight / 2;
			const tileCx = rect.left + rect.width / 2;
			const tileCy = rect.top + rect.height / 2;
			const targetW = Math.min(window.innerWidth * 0.82, 720);
			const targetH = window.innerHeight * 0.68;
			const ratio = Math.max(0.18, Math.min(0.85, Math.min(rect.width / targetW, rect.height / targetH)));
			focusOrigin = {
				dx: tileCx - cx,
				dy: tileCy - cy,
				sx: ratio,
				sy: ratio
			};
		} else {
			focusOrigin = { dx: 0, dy: 0, sx: 0.45, sy: 0.45 };
		}
		focusedItem = item;
	}

	function closeFocus() {
		focusedItem = null;
	}

	function fluidZoom(node, { duration = 480 } = {}) {
		const { dx, dy, sx } = focusOrigin;
		return {
			duration,
			easing: quintOut,
			css: (t) => {
				const inv = 1 - t;
				const tx = dx * inv;
				const ty = dy * inv;
				const s = sx + (1 - sx) * t;
				return `transform: translate3d(${tx}px, ${ty}px, 0) scale(${s}); opacity: ${Math.min(1, t * 1.35)};`;
			}
		};
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="drift-stage"
	class:has-hover={hoveredId !== null}
	class:has-focus={focusedItem !== null}
	bind:this={stageEl}
	style="
		--dw-perspective: {perspective}px;
		--dw-depth: -{depth}px;
		--dw-gap: {gap}px;
		--dw-radius: {radius}px;
		--dw-dim: {dim};
		--dw-lift: {lift}px;
		--dw-aspect: {tileWidth} / {tileHeight};
		--dw-fade-stop: {Math.round(fade * 55)}%;
	"
	onpointerenter={() => (isWallHovered = true)}
	onpointermove={handlePointerMove}
	onpointerleave={handlePointerLeave}
>
	<div
		class="drift-wall"
		style="
			grid-template-columns: repeat({activeColumns}, minmax(0, 1fr));
			transform:
				translate3d({-smoothX * parallax * 18}px, {-smoothY * parallax * 14}px, var(--dw-depth))
				rotateX({tilt - smoothY * parallax * 4}deg)
				rotateY({turn + smoothX * parallax * 5}deg)
				rotateZ({roll}deg);
		"
	>
		{#each columnData as colItems, colIdx}
			<div class="drift-col">
				<div
					class="drift-track"
					bind:this={trackEls[colIdx]}
					style="transform: translate3d(0, -{colOffsets[colIdx] || 0}px, 0);"
				>
					{#each [...colItems, ...colItems] as item, idx (`${colIdx}-${idx}-${item.uid}`)}
						{@const tileKey = `${colIdx}-${idx}`}
						{@const isTileHovered = hoveredId === tileKey}
						<button
							type="button"
							class="drift-tile"
							class:is-hovered={isTileHovered}
							class:use-grayscale={grayscale}
							aria-label={item.title || 'View packaging design'}
							onpointerenter={() => handleTileEnter(tileKey)}
							onpointerleave={() => handleTileLeave(tileKey)}
							onclick={(e) => openFocus(item, e)}
						>
							<div class="drift-tile-inner">
								<img src={item.url} alt={item.title || 'Packaging work'} loading="lazy" draggable="false" />
								{#if item.title}
									<div class="tile-caption">{item.title}</div>
								{/if}
							</div>
						</button>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	{#if focusedItem}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			class="drift-focus-overlay"
			role="dialog"
			aria-modal="true"
			aria-label={focusedItem.title || 'Packaging Preview'}
			tabindex="-1"
			transition:fadeTransition={{ duration: 320, easing: cubicOut }}
			onclick={closeFocus}
		>
			<div class="drift-focus-card" transition:fluidZoom={{ duration: 480 }}>
				<img src={focusedItem.url} alt={focusedItem.title || 'Packaging work'} draggable="false" />
				{#if focusedItem.title}
					<div class="drift-focus-title">{focusedItem.title}</div>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	.drift-stage {
		position: relative;
		width: 100vw;
		height: 100dvh;
		min-height: 540px;
		margin-left: calc(50% - 50vw);
		overflow: hidden;
		perspective: var(--dw-perspective);
		perspective-origin: 50% 50%;
		-webkit-mask-image: linear-gradient(
			to bottom,
			transparent 0%,
			#000 var(--dw-fade-stop),
			#000 calc(100% - var(--dw-fade-stop)),
			transparent 100%
		);
		mask-image: linear-gradient(
			to bottom,
			transparent 0%,
			#000 var(--dw-fade-stop),
			#000 calc(100% - var(--dw-fade-stop)),
			transparent 100%
		);
	}

	.drift-wall {
		position: absolute;
		inset: -12%;
		display: grid;
		gap: var(--dw-gap);
		transform-style: preserve-3d;
		will-change: transform;
		transition:
			filter 0.42s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.drift-col {
		position: relative;
		height: 100%;
		overflow: visible;
		transform-style: preserve-3d;
	}

	.drift-track {
		display: flex;
		flex-direction: column;
		gap: var(--dw-gap);
		transform-style: preserve-3d;
		will-change: transform;
	}

	.drift-tile {
		position: relative;
		width: 100%;
		aspect-ratio: var(--dw-aspect);
		border: none;
		padding: 0;
		background: transparent;
		text-align: left;
		transform-style: preserve-3d;
		overflow: visible;
		transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1);
		cursor: zoom-in;
	}

	.drift-tile-inner {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: var(--dw-radius);
		overflow: hidden;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		transform: translate3d(0, 0, 0);
		transition:
			transform 0.5s cubic-bezier(0.22, 1, 0.36, 1),
			filter 0.45s ease,
			box-shadow 0.5s cubic-bezier(0.22, 1, 0.36, 1);
		pointer-events: none;
	}

	.drift-stage.has-focus .drift-wall {
		filter: blur(6px);
		opacity: 0.24;
	}

	.drift-focus-overlay {
		position: absolute;
		inset: 0;
		z-index: 60;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
		background: rgba(18, 18, 18, 0.62);
		backdrop-filter: blur(4px);
		cursor: zoom-out;
	}

	.drift-focus-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		max-width: min(82vw, 720px);
		max-height: 82dvh;
		pointer-events: none;
		will-change: transform, opacity;
	}

	.drift-focus-card img {
		max-width: 100%;
		max-height: 68dvh;
		width: auto;
		height: auto;
		object-fit: contain;
		border-radius: var(--dw-radius);
		box-shadow: 0 32px 80px rgba(0, 0, 0, 0.65);
		display: block;
	}

	.drift-focus-title {
		color: #fffaf4;
		font-family: var(--font-heading, 'Bricolage Grotesque', system-ui, sans-serif);
		font-size: clamp(1rem, 2vw, 1.35rem);
		font-weight: 800;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		text-align: center;
	}

	.drift-tile.use-grayscale .drift-tile-inner {
		filter: grayscale(1) contrast(1.04);
	}

	.drift-stage.has-hover .drift-tile:not(.is-hovered) {
		opacity: var(--dw-dim);
	}

	.drift-tile.is-hovered {
		z-index: 30;
		opacity: 1 !important;
	}

	.drift-tile.is-hovered .drift-tile-inner {
		filter: grayscale(0) contrast(1) !important;
		transform: translate3d(0, 0, var(--dw-lift)) scale(1.03);
		box-shadow: 0 28px 60px rgba(0, 0, 0, 0.55);
	}

	.drift-tile img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		pointer-events: none;
	}

	.tile-caption {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 0.55rem 0.75rem;
		background: linear-gradient(to top, rgba(0, 0, 0, 0.86), transparent);
		color: #fff;
		font-family: 'Space Mono', monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.03em;
		opacity: 0;
		transform: translateY(6px);
		transition:
			opacity 0.25s ease,
			transform 0.25s ease;
		pointer-events: none;
	}

	.drift-tile.is-hovered .tile-caption {
		opacity: 1;
		transform: translateY(0);
	}
</style>
