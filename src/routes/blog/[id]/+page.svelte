<script>
	let { data } = $props();
	let post = $derived(data.post);

	// Reading Progress Logic
	let scrollY = $state(0);
	let pageHeight = $state(0);
	let progress = $derived(Math.min(100, (scrollY / (pageHeight - 800)) * 100));

	import { onMount } from 'svelte';
	import { formatBlogContent } from '$lib/blogFormat.js';

	let contentEl = $state(null);
	let highlighterOn = $state(true);
	let touchStartPoint = null;
	const activeTimers = new Set();

	function clearMark(mark) {
		if (!mark || !mark.parentNode) return;
		const parent = mark.parentNode;
		while (mark.firstChild) {
			parent.insertBefore(mark.firstChild, mark);
		}
		parent.removeChild(mark);
		parent.normalize();
	}

	function applyHighlightRange(range) {
		if (!contentEl || !range || range.collapsed) return;
		if (!contentEl.contains(range.commonAncestorContainer)) return;

		const textNodes = [];
		const walker = document.createTreeWalker(contentEl, NodeFilter.SHOW_TEXT);
		let node;
		while ((node = walker.nextNode())) {
			if (!node.nodeValue || !node.nodeValue.trim()) continue;
			if (range.intersectsNode(node)) {
				textNodes.push(node);
			}
		}

		if (textNodes.length === 0) return;

		const createdMarks = [];
		const startContainer = range.startContainer;
		const startOffset = range.startOffset;
		const endContainer = range.endContainer;
		const endOffset = range.endOffset;

		for (const textNode of textNodes) {
			let start = textNode === startContainer ? startOffset : 0;
			let end = textNode === endContainer ? endOffset : textNode.nodeValue.length;
			if (start >= end) continue;

			let targetNode = textNode;
			if (end < targetNode.nodeValue.length) {
				targetNode.splitText(end);
			}
			if (start > 0) {
				targetNode = targetNode.splitText(start);
			}

			const mark = document.createElement('mark');
			mark.className = 'ephemeral-highlight';
			targetNode.parentNode.insertBefore(mark, targetNode);
			mark.appendChild(targetNode);
			createdMarks.push(mark);
		}

		if (createdMarks.length === 0) return;

		const fadeTimer = setTimeout(() => {
			for (const mark of createdMarks) {
				mark.classList.add('is-fading');
			}
			activeTimers.delete(fadeTimer);
		}, 4500);

		const removeTimer = setTimeout(() => {
			for (const mark of createdMarks) {
				clearMark(mark);
			}
			activeTimers.delete(removeTimer);
		}, 5000);

		activeTimers.add(fadeTimer);
		activeTimers.add(removeTimer);
	}

	function getCaretPoint(x, y) {
		if (document.caretRangeFromPoint) {
			const r = document.caretRangeFromPoint(x, y);
			return r ? { node: r.startContainer, offset: r.startOffset } : null;
		}
		if (document.caretPositionFromPoint) {
			const p = document.caretPositionFromPoint(x, y);
			return p ? { node: p.offsetNode, offset: p.offset } : null;
		}
		return null;
	}

	function handleHighlightSelection() {
		if (!highlighterOn || !contentEl) return;
		const sel = window.getSelection();
		if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

		const rawText = sel.toString();
		if (!rawText || !rawText.trim()) return;

		const range = sel.getRangeAt(0);
		applyHighlightRange(range);
		sel.removeAllRanges();
	}

	function handleTouchStart(e) {
		if (!highlighterOn || !contentEl || e.touches.length !== 1) return;
		const t = e.touches[0];
		touchStartPoint = getCaretPoint(t.clientX, t.clientY);
	}

	function handleTouchMove(e) {
		if (!highlighterOn || !contentEl || !touchStartPoint || e.touches.length !== 1) return;
		e.preventDefault();
		const t = e.touches[0];
		const endPoint = getCaretPoint(t.clientX, t.clientY);
		if (!endPoint) return;
		if (!contentEl.contains(touchStartPoint.node) || !contentEl.contains(endPoint.node)) return;

		const sel = window.getSelection();
		if (!sel) return;
		const range = document.createRange();
		const cmp = touchStartPoint.node.compareDocumentPosition(endPoint.node);
		const isForward =
			cmp === 0
				? touchStartPoint.offset <= endPoint.offset
				: Boolean(cmp & Node.DOCUMENT_POSITION_FOLLOWING);

		if (isForward) {
			range.setStart(touchStartPoint.node, touchStartPoint.offset);
			range.setEnd(endPoint.node, endPoint.offset);
		} else {
			range.setStart(endPoint.node, endPoint.offset);
			range.setEnd(touchStartPoint.node, touchStartPoint.offset);
		}
		sel.removeAllRanges();
		sel.addRange(range);
	}

	function handleTouchEnd() {
		if (!highlighterOn) {
			touchStartPoint = null;
			return;
		}
		touchStartPoint = null;
		handleHighlightSelection();
	}

	onMount(() => {
		pageHeight = document.documentElement.scrollHeight;
		if (window.matchMedia('(pointer: coarse)').matches) {
			highlighterOn = false;
		}
		return () => {
			for (const timer of activeTimers) {
				clearTimeout(timer);
			}
			activeTimers.clear();
		};
	});
</script>

<svelte:window bind:scrollY />

<svelte:head>
	<title>{post.title} | YOUNIQUE</title>
</svelte:head>

<!-- Reading Progress Bar -->
<div class="reading-progress" style="width: {progress}%"></div>

<div class="grain-overlay"></div>

<nav class="blog-nav">
	<a href="/#blog" class="back-btn">&larr; BACK TO FEED</a>
	<button
		type="button"
		class="highlighter-toggle"
		class:is-on={highlighterOn}
		aria-pressed={highlighterOn}
		title={highlighterOn ? 'Highlighter ON (drag text to mark) — click to scroll' : 'Highlighter OFF (scroll mode) — click to enable'}
		onclick={() => (highlighterOn = !highlighterOn)}
	>
		<svg class="hl-icon" viewBox="0 0 24 24" aria-hidden="true">
			<path
				d="M16.5 3.5L20.5 7.5L8.5 19.5L3.5 20.5L4.5 15.5L16.5 3.5Z"
				fill="var(--color-1)"
				stroke="#000"
				stroke-width="2"
				stroke-linejoin="miter"
			/>
			<path d="M13.5 6.5L17.5 10.5" stroke="#000" stroke-width="2" />
			<path d="M3.5 20.5L6.5 19.9L4.1 17.5L3.5 20.5Z" fill="#000" />
		</svg>
		<span>{highlighterOn ? 'ON' : 'OFF'}</span>
	</button>
</nav>

<main class="page-transition">
	<article class="post-detail">
		<header class="header-section">
			<div class="meta">
				<span class="category">DESIGN | MANIFESTO</span>
				<time class="date">{post.date}</time>
			</div>
			<h1 class="title">{post.title}</h1>
		</header>

		<div class="image-hero">
			{#if post.image}
				<img src={post.image} alt={post.title} class="hero-img" />
			{/if}
			<div class="id-tag">ID: {post.id.toString().slice(-4).padStart(3, '0')}</div>
		</div>

		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="content"
			class:highlighter-on={highlighterOn}
			bind:this={contentEl}
			onmouseup={handleHighlightSelection}
			ontouchstart={handleTouchStart}
			ontouchmove={handleTouchMove}
			ontouchend={handleTouchEnd}
		>
			{@html formatBlogContent(post.content || post.excerpt)}
		</div>

		<footer class="post-footer">
			<div class="footer-line"></div>
			<p class="end-text">END OF RECORD | DEFY THE DEFAULT</p>
		</footer>
	</article>
</main>

<style>
	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		height: 6px;
		background: var(--color-1);
		z-index: 2000;
		transition: width 0.1s;
		border-bottom: 2px solid #000;
	}

	.grain-overlay {
		position: fixed;
		inset: 0;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
		opacity: 0.05;
		pointer-events: none;
		z-index: 1000;
	}

	.blog-nav {
		position: fixed;
		top: 8rem; /* Moved down to clear the main header logo */
		left: 2rem;
		z-index: 1500;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.highlighter-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.45rem 0.75rem;
		background: var(--color-5);
		color: var(--color-3);
		border: 3px solid #000;
		box-shadow: 4px 4px 0px #000;
		font-family: 'Space Mono', monospace;
		font-size: 0.78rem;
		font-weight: 900;
		letter-spacing: 0.05em;
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease,
			background-color 0.15s ease,
			color 0.15s ease;
	}

	.highlighter-toggle.is-on {
		background: var(--color-1);
		color: #000;
	}

	.highlighter-toggle:hover {
		transform: translate(-1px, -1px);
		box-shadow: 6px 6px 0px #000;
	}

	.hl-icon {
		width: 15px;
		height: 15px;
		flex-shrink: 0;
	}

	.back-btn {
		background: var(--color-4);
		border: 3px solid #000;
		padding: 0.8rem 1.5rem;
		font-weight: 900;
		text-decoration: none;
		color: #000;
		box-shadow: 6px 6px 0px #000;
		transition: all 0.2s;
		font-size: 0.9rem;
		display: inline-block;
	}

	.back-btn:hover {
		transform: translate(-2px, -2px);
		box-shadow: 10px 10px 0px #000;
		background: var(--color-1);
	}

	.post-detail {
		max-width: 900px;
		margin: 0 auto;
		padding: 8rem 2rem 0;
		background: var(--color-5);
		min-height: auto;
		border-left: 4px solid #000;
		border-right: 4px solid #000;
		box-shadow:
			30px 0 0 rgba(0, 0, 0, 0.05),
			-30px 0 0 rgba(0, 0, 0, 0.05);
	}

	.header-section {
		margin-bottom: 4rem;
	}

	.meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 4px solid #000;
		padding-bottom: 1.5rem;
		margin-bottom: 2rem;
	}

	.category {
		font-weight: 900;
		background: #000;
		color: var(--color-1);
		padding: 0.2rem 0.8rem;
		font-size: 0.8rem;
	}

	.date {
		font-weight: 700;
		font-size: 0.9rem;
		opacity: 0.6;
		font-family: 'Space Mono', monospace;
	}

	.title {
		font-family: var(--font-heading);
		font-size: clamp(2.5rem, 8vw, 5rem);
		line-height: 0.9;
		letter-spacing: -0.04em;
		margin: 0;
		color: var(--color-3);
		text-transform: uppercase;
	}

	.image-hero {
		width: 100%;
		margin: 0 0 5rem 0;
		position: relative;
		border: 4px solid #000;
		box-shadow: 15px 15px 0px var(--color-4);
		background: #000;
		overflow: hidden;
	}

	.hero-img {
		width: 100%;
		height: auto;
		display: block;
		filter: contrast(1.1) brightness(0.9);
	}

	.id-tag {
		position: absolute;
		bottom: 20px;
		right: 20px;
		background: var(--color-1);
		color: #000;
		padding: 0.5rem 1rem;
		font-weight: 900;
		border: 3px solid #000;
		font-family: monospace;
	}

	.content {
		font-size: clamp(1rem, 2vw, 1.2rem);
		line-height: 1.65;
		white-space: pre-wrap;
		color: var(--color-3);
		font-family: 'Space Mono', monospace;
		font-weight: 400;
		column-count: 1;
		margin-bottom: 2rem;
		cursor: text;
		touch-action: pan-y;
	}

	.content.highlighter-on {
		cursor:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'%3E%3Cpath d='M17.5 3.5L22.5 8.5L9.5 21.5L3.5 22.5L4.5 16.5L17.5 3.5Z' fill='%23FFF602' stroke='%23000' stroke-width='2' stroke-linejoin='miter'/%3E%3Cpath d='M14.5 6.5L19.5 11.5' stroke='%23000' stroke-width='2'/%3E%3Cpath d='M3.5 22.5L7 21.8L4.2 19L3.5 22.5Z' fill='%23000'/%3E%3C/svg%3E")
				3 22,
			text;
		touch-action: none;
		-webkit-user-select: text;
		user-select: text;
	}

	.content :global(h3) {
		display: inline-block;
		background: var(--color-3);
		color: var(--color-5);
		border-left: 4px solid var(--color-1);
		padding: 0.22rem 0.65rem;
		margin: 1.35rem 0 0.25rem;
		font-size: 1.04em;
		font-weight: 900;
		letter-spacing: 0.02em;
		line-height: 1.35;
	}

	.content :global(strong),
	.content :global(b) {
		background: color-mix(in srgb, var(--color-1) 24%, transparent);
		border-bottom: 2px solid var(--color-1);
		padding: 0.04rem 0.28rem;
		font-weight: 800;
		color: var(--color-3);
	}

	.content :global(mark.ephemeral-highlight) {
		background: var(--color-1);
		color: #000;
		padding: 0.04em 0.14em;
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
		transition:
			background-color 0.5s ease,
			color 0.5s ease,
			opacity 0.5s ease;
	}

	.content :global(mark.ephemeral-highlight.is-fading) {
		background: transparent;
		color: inherit;
	}

	.content::first-letter {
		font-size: 4rem;
		font-weight: 900;
		float: left;
		line-height: 0.8;
		margin-right: 0.5rem;
		background: #000;
		color: #fff;
		padding: 0.5rem;
		border: 3px solid var(--color-1);
		transform: rotate(-3deg);
	}

	.post-footer {
		padding-top: 2rem;
		text-align: center;
	}

	.footer-line {
		height: 4px;
		background: #000;
		margin-bottom: 2rem;
	}

	.end-text {
		font-weight: 900;
		font-size: 0.8rem;
		letter-spacing: 0.2em;
		opacity: 0.4;
		margin: 0;
		padding-bottom: 1.5rem; /* Interior breathing room, borders will follow the container */
	}

	@media (max-width: 768px) {
		.post-detail {
			padding: 5rem 1rem 0;
			border: none;
			box-shadow: none;
		}
		.title {
			font-size: 2.5rem;
		}
		.image-hero {
			margin-bottom: 3rem;
		}
		.content {
			font-size: 0.95rem;
			line-height: 1.5;
		}
		.blog-nav {
			top: 11rem;
			left: 1rem;
			flex-direction: row;
			align-items: center;
			gap: 0.5rem;
		}
		.back-btn {
			padding: 0.6rem 1rem;
			font-size: 0.75rem;
		}
		.highlighter-toggle {
			padding: 0.5rem 0.65rem;
			font-size: 0.72rem;
		}
	}
</style>
