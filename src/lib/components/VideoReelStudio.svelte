<script>
	import { onDestroy } from 'svelte';

	let { items = [] } = $props();

	let selectedIndex = $state(0);
	let isPlaying = $state(false);
	let isMuted = $state(true);
	let currentSec = $state(0);
	let realVideoDuration = $state(0);
	let videoEl = $state(null);
	let playTimer = null;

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
	});
</script>

<section class="reel-studio-section" aria-label="Curated Cuts & Reels">
	<div class="reel-split-grid">
		<!-- Left Column: Active 9:16 Reel -->
		<div class="reel-left-col">
			<div class="reel-stage-frame">
				{#if activeYoutubeId}
					{#key activeYoutubeId}
						<iframe
							src="https://www.youtube.com/embed/{activeYoutubeId}?rel=0&modestbranding=1&playsinline=1&loop=1&playlist={activeYoutubeId}"
							title={activeItem.title || 'YouTube Reel'}
							class="reel-video-el reel-iframe-el"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowfullscreen
						></iframe>
					{/key}
				{:else if activeInstagramId}
					{#key activeInstagramId}
						<iframe
							src="https://www.instagram.com/reel/{activeInstagramId}/embed/"
							title={activeItem.title || 'Instagram Reel'}
							class="reel-video-el reel-iframe-el"
							allowtransparency="true"
							allowfullscreen
						></iframe>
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

				<!-- Minimal Transport Controls -->
				<div class="reel-control-bar">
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
									playsinline
									class="reel-thumb-video"
								></video>
							{:else}
								<span class="reel-thumb-tag">{String(idx + 1).padStart(2, '0')}</span>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.reel-studio-section {
		max-width: 1200px;
		margin: 0 auto;
		width: 100%;
		padding: 0 2rem;
	}

	.reel-split-grid {
		display: grid;
		grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
		gap: 3rem;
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

	.reel-iframe-el {
		border: none;
		background: #000000;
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
		opacity: 0.55;
		cursor: pointer;
		transition:
			opacity 180ms ease,
			transform 180ms ease;
	}

	.reel-card:hover {
		opacity: 0.9;
	}

	.reel-card.is-active {
		opacity: 1;
		outline: 2px solid var(--service-accent, #6bdac9);
		outline-offset: -2px;
	}

	.reel-card-thumb {
		width: 100%;
		aspect-ratio: 4 / 5;
		background: rgba(128, 128, 128, 0.12);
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
	}

	.reel-thumb-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		opacity: 0.65;
	}
</style>
