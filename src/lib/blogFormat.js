import { sanitizeBlogHtml } from './sanitize.js';

/**
 * Normalize legacy markdown/HTML blog content into systematic headings,
 * micro-subheadings, and ▶︎ bullets, then sanitize for safe rendering.
 * @param {string} raw
 * @returns {string}
 */
export function formatBlogContent(raw) {
	if (!raw || typeof raw !== 'string') return '';

	let text = raw.replace(/\r\n/g, '\n');

	// Standalone **Heading** or <b>Heading</b> lines -> <h3>Heading</h3>
	text = text.replace(/^[ \t]*\*\*([^*\n]+)\*\*[ \t]*$/gm, '<h3>$1</h3>');
	text = text.replace(/^[ \t]*<b>([^<\n]+)<\/b>[ \t]*$/gm, '<h3>$1</h3>');

	// Standalone plain numbered headings (e.g. "1. The Visual Inflation Crisis") -> <h3>
	text = text.replace(/^[ \t]*(\d+\.\s+[A-Z][^<\n.!?]{2,75})[ \t]*$/gm, '<h3>$1</h3>');
	// Standalone short colon headings (e.g. "Core Structural Pillars:") -> <h3>
	text = text.replace(/^[ \t]*([A-Z][A-Za-z0-9 &-]{3,55}):[ \t]*$/gm, '<h3>$1</h3>');

	// Bullet lines starting with * or - -> ▶︎
	text = text.replace(/^[ \t]*[*-][ \t]+/gm, '▶︎ ');

	// Remaining inline **micro-heading** -> <strong>micro-heading</strong>
	text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
	// Micro-heading pattern after ▶︎ or number (e.g. "▶︎ Label: body" or "1. Label: body")
	text = text.replace(/^(▶︎ |\d+\.\s+)([^:\n<]{2,45}:)\s+/gm, '$1<strong>$2</strong> ');

	// Keep spacing tight after <h3> under white-space: pre-wrap
	text = text.replace(/<\/h3>\n{2,}/g, '</h3>\n');

	return sanitizeBlogHtml(text);
}
