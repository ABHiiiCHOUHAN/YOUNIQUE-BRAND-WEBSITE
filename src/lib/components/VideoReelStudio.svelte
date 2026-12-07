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
	<!-- Section Header matching Branding's VISUAL SYSTEMS -->
	<div class="reel-header">
		<h2 class="reel-heading">CURATED CUTS &amp; REELS</h2>
		<p class="reel-lead">
			Rhythmic pacing, frame-accurate transitions, and color-graded verticals built for retention.
		</p>
	</div>

	<!-- Split-Pane Stage matching Print's side-by-side viewer -->
	<div class="reel-split-grid">
		<!-- Left Column: Active 9:16 Reel Stage + 1px Control Bar -->
		<div class="reel-left-col">
			<div class="reel-stage-frame">
				<div class="reel-viewport-box">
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
							<span class="reel-placeholder-tag">
								REEL PREVIEW / CUT #{String(selectedIndex + 1).padStart(2, '0')}
							</span>
							<span class="reel-placeholder-sub">VIDEO / 9:16</span>
							{#if isPlaying}
								<span class="reel-playing-indicator">PLAYING // {formatTime(currentSec)}</span>
							{/if}
						</div>
					{/if}
				</div>

				<!-- 1px-Divided Bottom Control Bar -->
				<div class="reel-control-bar">
					{#if activeYoutubeId}
						<span class="reel-timecode">YOUTUBE SHORT // 9:16</span>
						<a
							href={activeItem.url || `https://youtube.com/shorts/${activeYoutubeId}`}
							target="_blank"
							rel="noopener noreferrer"
							class="reel-ctrl-btn reel-ctrl-link"
						>
							OPEN YOUTUBE ↗
						</a>
					{:else if activeInstagramId}
						<span class="reel-timecode">INSTAGRAM REEL // 9:16</span>
						<a
							href={activeItem.url || `https://www.instagram.com/reel/${activeInstagramId}/`}
							target="_blank"
							rel="noopener noreferrer"
							class="reel-ctrl-btn reel-ctrl-link"
						>
							OPEN INSTAGRAM ↗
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

						<span class="reel-timecode">
							{formatTime(currentSec)} / {formatTime(activeDuration)}
						</span>

						<button
							type="button"
							class="reel-ctrl-btn"
							onclick={toggleMute}
							aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
						>
							{isMuted ? 'MUTED' : 'AUDIO'}
						</button>

						<button
							type="button"
							class="reel-ctrl-btn"
							onclick={resetReel}
							aria-label="Reset reel playback"
						>
							RESET
						</button>
					{/if}
				</div>
			</div>
		</div>

		<!-- Right Column: Curated Cuts Index -->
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
					{@const dur = getDurationSec(idx)}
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
								<span class="reel-thumb-tag">IG REEL / 9:16</span>
							{:else if item.video}
								<video
									src={item.video}
									preload="metadata"
									muted
									playsinline
									class="reel-thumb-video"
								></video>
							{:else}
								<span class="reel-thumb-tag">VIDEO / 9:16</span>
							{/if}
						</div>
						<div class="reel-card-footer">
							<div class="reel-card-top-meta">
								<span class="reel-card-num">CUT #{String(idx + 1).padStart(2, '0')}</span>
								<span class="reel-card-dur">{formatShortDuration(dur)}</span>
							</div>
							<div class="reel-card-title">{(item.title || `CUT ${idx + 1}`).toUpperCase()}</div>
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.reel-studio-section {
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
		padding: 0 2rem;
	}

	/* Header matching Branding's VISUAL SYSTEMS */
	.reel-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid rgba(255, 250, 244, 0.22);
		margin-bottom: 2.25rem;
	}

	.reel-heading {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 900;
		letter-spacing: 0.2em;
		color: #fffaf4;
		opacity: 0.92;
		text-transform: uppercase;
	}

	.reel-lead {
		margin: 0;
		max-width: 48ch;
		font-size: 0.95rem;
		line-height: 1.55;
		font-weight: 500;
		color: #fffaf4;
		opacity: 0.78;
	}

	/* Split-Pane Stage */
	.reel-split-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
		gap: 2.25rem;
		align-items: start;
	}

	@media (max-width: 960px) {
		.reel-split-grid {
			grid-template-columns: 1fr;
		}
	}

	.reel-left-col,
	.reel-right-col {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.reel-stage-frame {
		border: 1px solid rgba(255, 250, 244, 0.25);
		border-radius: 0;
		background: #141414;
		display: flex;
		flex-direction: column;
	}

	.reel-viewport-box {
		width: 100%;
		padding: 2rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #161616;
	}

	.reel-video-el,
	.reel-placeholder-surface {
		width: min(100%, 320px);
		aspect-ratio: 9 / 16;
		border: 1px solid rgba(255, 250, 244, 0.25);
		border-radius: 0;
		background: #111111;
		display: block;
		object-fit: cover;
	}

	.reel-placeholder-surface {
		background: repeating-linear-gradient(
			-45deg,
			rgba(255, 250, 244, 0.03),
			rgba(255, 250, 244, 0.03) 10px,
			transparent 10px,
			transparent 20px
		);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.65rem;
		padding: 1.5rem;
		text-align: center;
	}

	.reel-placeholder-tag {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		padding: 0.45rem 0.75rem;
		border: 1px solid rgba(255, 250, 244, 0.35);
		border-radius: 0;
		color: var(--service-ink-dark, #6bdac9);
		background: #1c1c1c;
	}

	.reel-placeholder-sub {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		color: rgba(255, 250, 244, 0.55);
	}

	.reel-playing-indicator {
		margin-top: 0.35rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: var(--service-on-accent, #111111);
		background: var(--service-accent, #6bdac9);
		padding: 0.2rem 0.5rem;
	}

	/* 1px-Divided Bottom Control Bar */
	.reel-control-bar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-top: 1px solid rgba(255, 250, 244, 0.25);
		background: #161616;
	}

	.reel-ctrl-btn {
		padding: 0.35rem 0.65rem;
		border: 1px solid rgba(255, 250, 244, 0.3);
		border-radius: 0;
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

	.reel-ctrl-btn:hover {
		background: var(--service-accent, #6bdac9);
		color: var(--service-on-accent, #111111);
		border-color: var(--service-accent, #6bdac9);
	}

	.reel-ctrl-link {
		margin-left: auto;
		text-decoration: none;
	}

	.reel-iframe-el {
		border: 1px solid rgba(255, 250, 244, 0.25);
		background: #000000;
	}

	.reel-scrubber {
		flex: 1;
		min-width: 90px;
		appearance: none;
		height: 3px;
		background: rgba(255, 250, 244, 0.24);
		border-radius: 0;
		outline: none;
		cursor: pointer;
	}

	.reel-scrubber::-webkit-slider-thumb {
		appearance: none;
		width: 12px;
		height: 12px;
		background: var(--service-accent, #6bdac9);
		border: 1px solid #111111;
		border-radius: 0;
		cursor: pointer;
	}

	.reel-scrubber::-moz-range-thumb {
		width: 12px;
		height: 12px;
		background: var(--service-accent, #6bdac9);
		border: 1px solid #111111;
		border-radius: 0;
		cursor: pointer;
	}

	.reel-timecode {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: rgba(255, 250, 244, 0.78);
		white-space: nowrap;
	}

	/* Right Column: Curated Cuts Index */
	.reel-index-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 0.85rem;
		border-bottom: 1px solid rgba(255, 250, 244, 0.22);
		margin-bottom: 1.15rem;
	}

	.reel-counter {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.85rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		color: rgba(255, 250, 244, 0.78);
	}

	.reel-nav-group {
		display: flex;
		gap: 0.5rem;
	}

	.reel-nav-btn {
		width: 36px;
		height: 36px;
		border: 1px solid rgba(255, 250, 244, 0.3);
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

	.reel-nav-btn:hover {
		background: var(--service-accent, #6bdac9);
		color: var(--service-on-accent, #111111);
		border-color: var(--service-accent, #6bdac9);
	}

	.reel-cards-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
		max-height: 540px;
		overflow-y: auto;
		padding-right: 0.25rem;
	}

	@media (max-width: 640px) {
		.reel-cards-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.reel-card {
		display: flex;
		flex-direction: column;
		padding: 0;
		margin: 0;
		border: 1px solid rgba(255, 250, 244, 0.2);
		border-radius: 0;
		background: #161616;
		text-align: left;
		cursor: pointer;
		transition:
			border-color 150ms ease,
			background-color 150ms ease;
	}

	.reel-card:hover {
		border-color: rgba(255, 250, 244, 0.55);
		background: rgba(255, 250, 244, 0.04);
	}

	.reel-card.is-active {
		border-color: var(--service-accent, #6bdac9);
		background: rgba(255, 250, 244, 0.05);
	}

	.reel-card-thumb {
		width: 100%;
		aspect-ratio: 4 / 3;
		border-bottom: 1px solid rgba(255, 250, 244, 0.2);
		background: repeating-linear-gradient(
			-45deg,
			rgba(255, 250, 244, 0.03),
			rgba(255, 250, 244, 0.03) 8px,
			transparent 8px,
			transparent 16px
		);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.5rem;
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
		font-size: 0.6rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		padding: 0.25rem 0.45rem;
		border: 1px solid rgba(255, 250, 244, 0.3);
		border-radius: 0;
		color: var(--service-ink-dark, #6bdac9);
		background: #1c1c1c;
	}

	.reel-card-footer {
		padding: 0.65rem 0.7rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.reel-card-top-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}

	.reel-card-num {
		color: var(--service-ink-dark, #6bdac9);
	}

	.reel-card-dur {
		color: rgba(255, 250, 244, 0.6);
	}

	.reel-card-title {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.04em;
		color: #fffaf4;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	@media (max-width: 768px) {
		.reel-studio-section {
			padding: 0 1.25rem;
		}
		.reel-viewport-box {
			padding: 1.25rem;
		}
	}
</style>
