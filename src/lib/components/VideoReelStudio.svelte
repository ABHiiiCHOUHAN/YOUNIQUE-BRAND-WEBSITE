<script>
	import { onDestroy } from 'svelte';

	let { items = [] } = $props();

	let selectedIndex = $state(0);
	let isPlaying = $state(false);
	let isMuted = $state(true);
	let currentSec = $state(0);
	let realVideoDuration = $state(0);
	let videoEl = $state(null);
	let ytEmbedActive = $state(false);
	let playTimer = null;
	let controlsVisible = $state(false);
	let controlsHovering = $state(false);
	let hideTimer = null;

	function wakeControls() {
		controlsVisible = true;
		if (hideTimer) clearTimeout(hideTimer);
		hideTimer = setTimeout(() => {
			if (!controlsHovering) controlsVisible = false;
		}, 1800);
	}

	function handleThumbEnter(e) {
		const vid = e.currentTarget.querySelector('video');
		if (vid) {
			vid.play().catch(() => {});
		}
	}

	function handleThumbLeave(e) {
		const vid = e.currentTarget.querySelector('video');
		if (vid) {
			vid.pause();
			vid.currentTime = 0;
		}
	}

	function getDurationSec(idx) {
		return 25 + ((idx * 7) % 35);
	}

	function formatTime(sec) {
		const s = Math.max(0, Math.floor(sec));
		const mm = String(Math.floor(s / 60)).padStart(2, '0');
		const ss = String(s % 60).padStart(2, '0');
		return `${mm}:${ss}`;
	}

	function formatShortDuration(sec) {
		const s = Math.max(0, Math.floor(sec));
		const mm = Math.floor(s / 60);
		const ss = String(s % 60).padStart(2, '0');
		return `${mm}:${ss}`;
	}

	function getYouTubeId(item) {
		if (!item) return null;
		if (item.youtubeId) return item.youtubeId;
		const raw = item.video || item.url || '';
		const match = raw.match(
			/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
		);
		return match ? match[1] : null;
	}

	function getInstagramId(item) {
		if (!item) return null;
		if (item.instagramId) return item.instagramId;
		const raw = item.video || item.url || '';
		const match = raw.match(/instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/);
		return match ? match[1] : null;
	}

	let activeItem = $derived(items[selectedIndex] || { title: 'REEL CUT' });
	let activeYoutubeId = $derived(getYouTubeId(activeItem));
	let activeInstagramId = $derived(getInstagramId(activeItem));
	let hasRealVideo = $derived(
		Boolean(activeItem?.video) && !activeYoutubeId && !activeInstagramId
	);
	let activeDuration = $derived(
		hasRealVideo && realVideoDuration > 0 ? realVideoDuration : getDurationSec(selectedIndex)
	);

	function stopSimTimer() {
		if (playTimer) {
			clearInterval(playTimer);
			playTimer = null;
		}
	}

	function selectCut(idx) {
		if (!items.length) return;
		selectedIndex = (idx + items.length) % items.length;
		currentSec = 0;
		realVideoDuration = 0;
		isPlaying = false;
		ytEmbedActive = false;
		stopSimTimer();
		if (videoEl) {
			videoEl.pause();
			videoEl.currentTime = 0;
		}
	}

	function togglePlay() {
		if (hasRealVideo && videoEl) {
			if (videoEl.paused) {
				videoEl.play();
				isPlaying = true;
			} else {
				videoEl.pause();
				isPlaying = false;
			}
			return;
		}

		isPlaying = !isPlaying;
		stopSimTimer();
		if (isPlaying) {
			playTimer = setInterval(() => {
				if (currentSec + 1 >= activeDuration) {
					currentSec = 0;
				} else {
					currentSec += 1;
				}
			}, 1000);
		}
	}

	function handleScrub(e) {
		const val = Number(e.currentTarget.value);
		currentSec = val;
		if (hasRealVideo && videoEl) {
			videoEl.currentTime = val;
		}
	}

	function toggleMute() {
		isMuted = !isMuted;
		if (videoEl) {
			videoEl.muted = isMuted;
		}
	}

	function resetReel() {
		currentSec = 0;
		isPlaying = false;
		stopSimTimer();
		if (videoEl) {
			videoEl.pause();
			videoEl.currentTime = 0;
		}
	}

	onDestroy(() => {
		stopSimTimer();
		if (hideTimer) clearTimeout(hideTimer);
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<section
	class="reel-studio-section"
	aria-label="Curated Cuts & Reels"
	onpointermove={wakeControls}
	onpointerdown={wakeControls}
>
	<div class="reel-split-grid">
		<!-- Left Column: Active 9:16 Reel -->
		<div class="reel-left-col">
			<div class="reel-stage-frame">
				{#if activeYoutubeId}
					{#key activeYoutubeId}
						<div class="reel-embed-box">
							{#if ytEmbedActive}
								<iframe
									src="https://www.youtube.com/embed/{activeYoutubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&loop=1&playlist={activeYoutubeId}"
									title={activeItem.title || 'YouTube Reel'}
									class="reel-iframe-el"
									allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
									allowfullscreen
								></iframe>
							{:else}
								<button
									type="button"
									class="reel-yt-facade"
									onclick={() => (ytEmbedActive = true)}
									aria-label="Play {activeItem.title || 'YouTube Reel'}"
								>
									<img
										src="https://img.youtube.com/vi/{activeYoutubeId}/hqdefault.jpg"
										alt={activeItem.title || 'YouTube Reel'}
										class="reel-yt-poster"
									/>
									<span class="reel-yt-play" aria-hidden="true">
										<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
											<path d="M8 5.5v13l11-6.5-11-6.5z" />
										</svg>
									</span>
								</button>
							{/if}
						</div>
					{/key}
				{:else if activeInstagramId}
					{#key activeInstagramId}
						<div class="reel-embed-box">
							<iframe
								src="https://www.instagram.com/reel/{activeInstagramId}/embed/"
								title={activeItem.title || 'Instagram Reel'}
								class="reel-iframe-el"
								allowtransparency="true"
								allowfullscreen
							></iframe>
						</div>
					{/key}
				{:else if hasRealVideo}
					{#key activeItem.video}
						<video
							bind:this={videoEl}
							src={activeItem.video}
							muted={isMuted}
							playsinline
							loop
							class="reel-video-el"
							onclick={togglePlay}
							onloadedmetadata={() => {
								if (videoEl && Number.isFinite(videoEl.duration)) {
									realVideoDuration = Math.ceil(videoEl.duration);
								}
							}}
							ontimeupdate={() => {
								if (videoEl) currentSec = Math.floor(videoEl.currentTime);
							}}
						></video>
					{/key}
				{:else}
					<div class="reel-placeholder-surface">
						<span class="reel-placeholder-tag">#{String(selectedIndex + 1).padStart(2, '0')}</span>
					</div>
				{/if}

				<!-- Minimal Auto-Hiding Transport Controls -->
				<div
					class="reel-control-bar"
					class:is-visible={controlsVisible || isPlaying}
					onpointerenter={() => {
						controlsHovering = true;
						wakeControls();
					}}
					onpointerleave={() => {
						controlsHovering = false;
						wakeControls();
					}}
				>
					{#if activeYoutubeId}
						<a
							href={activeItem.url || `https://youtube.com/shorts/${activeYoutubeId}`}
							target="_blank"
							rel="noopener noreferrer"
							class="reel-ctrl-btn reel-ctrl-link"
						>
							YOUTUBE ↗
						</a>
					{:else if activeInstagramId}
						<a
							href={activeItem.url || `https://www.instagram.com/reel/${activeInstagramId}/`}
							target="_blank"
							rel="noopener noreferrer"
							class="reel-ctrl-btn reel-ctrl-link"
						>
							INSTAGRAM ↗
						</a>
					{:else}
						<button
							type="button"
							class="reel-ctrl-btn"
							onclick={togglePlay}
							aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
						>
							{isPlaying ? 'PAUSE' : 'PLAY'}
						</button>

						<input
							type="range"
							class="reel-scrubber"
							min="0"
							max={activeDuration}
							step="1"
							value={currentSec}
							oninput={handleScrub}
							aria-label="Timeline scrubber"
						/>

						<span class="reel-timecode">{formatTime(currentSec)}</span>

						<button
							type="button"
							class="reel-ctrl-btn"
							onclick={toggleMute}
							aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
						>
							{isMuted ? 'MUTED' : 'AUDIO'}
						</button>
					{/if}
				</div>
			</div>
		</div>

		<!-- Right Column: Clean Visual Reel Grid -->
		<div class="reel-right-col">
			<div class="reel-index-toolbar">
				<span class="reel-counter">
					{String(selectedIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
				</span>
				<div class="reel-nav-group">
					<button
						type="button"
						class="reel-nav-btn"
						onclick={() => selectCut(selectedIndex - 1)}
						aria-label="Previous cut"
					>
						←
					</button>
					<button
						type="button"
						class="reel-nav-btn"
						onclick={() => selectCut(selectedIndex + 1)}
						aria-label="Next cut"
					>
						→
					</button>
				</div>
			</div>

			<div class="reel-cards-grid">
				{#each items as item, idx}
					<button
						type="button"
						class="reel-card {selectedIndex === idx ? 'is-active' : ''}"
						onclick={() => selectCut(idx)}
						onpointerenter={handleThumbEnter}
						onpointerleave={handleThumbLeave}
						aria-label="Select cut {idx + 1}: {item.title || 'Reel'}"
					>
						<div class="reel-card-thumb">
							{#if getYouTubeId(item)}
								<img
									src="https://img.youtube.com/vi/{getYouTubeId(item)}/hqdefault.jpg"
									alt={item.title || 'YouTube Reel'}
									class="reel-thumb-video"
									loading="lazy"
								/>
							{:else if getInstagramId(item)}
								<span class="reel-thumb-tag">IG</span>
							{:else if item.video}
								<video
									src={item.video}
									preload="metadata"
									muted
									loop
									playsinline
									class="reel-thumb-video"
								></video>
							{:else}
								<span class="reel-thumb-tag">{String(idx + 1).padStart(2, '0')}</span>
							{/if}
							<span class="reel-thumb-index">{String(idx + 1).padStart(2, '0')}</span>
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.reel-studio-section {
		max-width: 1440px;
		margin: 0 auto;
		width: 100%;
		padding: 0 2.5rem;
	}

	.reel-split-grid {
		display: grid;
		grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
		gap: 4rem;
		align-items: start;
		justify-content: center;
	}

	@media (max-width: 900px) {
		.reel-split-grid {
			grid-template-columns: 1fr;
			gap: 2rem;
		}
	}

	.reel-left-col,
	.reel-right-col {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.reel-stage-frame {
		width: min(100%, 340px);
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.reel-video-el,
	.reel-placeholder-surface {
		width: 100%;
		aspect-ratio: 9 / 16;
		border: none;
		border-radius: 0;
		background: #111111;
		display: block;
		object-fit: cover;
		cursor: pointer;
	}

	.reel-placeholder-surface {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.reel-placeholder-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: var(--service-accent, #6bdac9);
	}

	.reel-control-bar {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.25rem 0;
		opacity: 0;
		transform: translateY(4px);
		pointer-events: none;
		transition:
			opacity 240ms ease,
			transform 240ms ease;
	}

	.reel-control-bar.is-visible {
		opacity: 1;
		transform: translateY(0);
		pointer-events: auto;
	}

	.reel-ctrl-btn {
		padding: 0.25rem 0.5rem;
		border: none;
		background: transparent;
		color: inherit;
		opacity: 0.75;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.7rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		cursor: pointer;
		transition:
			opacity 150ms ease,
			color 150ms ease;
	}

	.reel-ctrl-btn:hover {
		opacity: 1;
		color: var(--service-ink, #6bdac9);
	}

	.reel-ctrl-link {
		margin-left: auto;
		text-decoration: none;
	}

	.reel-embed-box {
		position: relative;
		width: 100%;
		aspect-ratio: 9 / 16;
		background: #000000;
		overflow: hidden;
	}

	.reel-iframe-el {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: none;
		background: #000000;
		display: block;
	}

	.reel-yt-facade {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		padding: 0;
		border: none;
		background: #000000;
		cursor: pointer;
		display: grid;
		place-items: center;
	}

	.reel-yt-poster {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.reel-yt-play {
		position: relative;
		z-index: 2;
		width: 58px;
		height: 58px;
		border-radius: 999px;
		display: grid;
		place-items: center;
		background: var(--color-1, #fdd803);
		color: #111111;
		border: 3px solid #111111;
		box-shadow: 4px 4px 0 #111111;
		padding-left: 3px;
		transition:
			transform 140ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 140ms cubic-bezier(0.2, 0, 0, 1);
	}

	.reel-yt-facade:hover .reel-yt-play {
		transform: translate(-2px, -2px);
		box-shadow: 6px 6px 0 #111111;
	}

	.reel-yt-facade:active .reel-yt-play {
		transform: translate(2px, 2px);
		box-shadow: 1px 1px 0 #111111;
	}

	.reel-scrubber {
		flex: 1;
		min-width: 80px;
		appearance: none;
		height: 2px;
		background: currentColor;
		opacity: 0.35;
		border-radius: 0;
		outline: none;
		cursor: pointer;
	}

	.reel-scrubber::-webkit-slider-thumb {
		appearance: none;
		width: 10px;
		height: 10px;
		background: var(--service-accent, #6bdac9);
		border: none;
		border-radius: 0;
		cursor: pointer;
	}

	.reel-scrubber::-moz-range-thumb {
		width: 10px;
		height: 10px;
		background: var(--service-accent, #6bdac9);
		border: none;
		border-radius: 0;
		cursor: pointer;
	}

	.reel-timecode {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.7rem;
		font-weight: 700;
		opacity: 0.65;
		white-space: nowrap;
	}

	/* Right Column: Clean Visual Grid */
	.reel-index-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	.reel-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		opacity: 0.65;
	}

	.reel-nav-group {
		display: flex;
		gap: 0.4rem;
	}

	.reel-nav-btn {
		width: 34px;
		height: 34px;
		border: none;
		background: transparent;
		color: inherit;
		opacity: 0.7;
		font-size: 1.05rem;
		font-weight: 700;
		display: grid;
		place-items: center;
		cursor: pointer;
		transition:
			opacity 150ms ease,
			color 150ms ease;
	}

	.reel-nav-btn:hover {
		opacity: 1;
		color: var(--service-ink, #6bdac9);
	}

	.reel-cards-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
		max-height: 560px;
		overflow-y: auto;
	}

	@media (max-width: 640px) {
		.reel-cards-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.reel-studio-section {
			padding: 0 1.25rem;
		}
	}

	.reel-card {
		padding: 0;
		margin: 0;
		border: none;
		background: transparent;
		opacity: 0.65;
		cursor: pointer;
		overflow: hidden;
		transition: opacity 150ms ease;
	}

	.reel-card:hover {
		opacity: 0.95;
	}

	.reel-card.is-active {
		opacity: 1;
		outline: 2px solid var(--service-accent, #6bdac9);
		outline-offset: -2px;
	}

	.reel-card-thumb {
		position: relative;
		width: 100%;
		aspect-ratio: 3 / 4;
		background: #141414;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.reel-thumb-video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		pointer-events: none;
		transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.reel-card:hover .reel-thumb-video {
		transform: scale(1.04);
	}

	.reel-thumb-index {
		position: absolute;
		top: 0.5rem;
		left: 0.5rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		color: #fffaf4;
		background: rgba(20, 20, 20, 0.72);
		padding: 0.15rem 0.35rem;
		opacity: 0;
		transition: opacity 150ms ease;
		pointer-events: none;
	}

	.reel-card:hover .reel-thumb-index,
	.reel-card.is-active .reel-thumb-index {
		opacity: 1;
	}

	.reel-thumb-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		opacity: 0.65;
	}
</style>
