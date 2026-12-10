import fs from 'fs/promises';
import path from 'path';

const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg']);

function formatVideoTitle(filename) {
	return filename
		.replace(/\.[^/.]+$/, '')
		.replace(/[-_]+/g, ' ')
		.trim()
		.replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function load({ fetch, params }) {
	const res = await fetch(`/api/projects/${params.id}`);
	if (!res.ok) return { project: null };
	const project = await res.json();

	if (Number(params.id) === 8 && project) {
		const externalItems = Array.isArray(project.gallery)
			? project.gallery.filter(
					(item) =>
						item?.type === 'youtube' ||
						item?.youtubeId ||
						item?.type === 'instagram' ||
						item?.instagramId ||
						(typeof item?.url === 'string' &&
							(item.url.includes('youtube.com') ||
								item.url.includes('youtu.be') ||
								item.url.includes('instagram.com')))
				)
			: [];

		let folderItems = [];
		try {
			const videosDir = path.resolve('static/assets/work/videos');
			const entries = await fs.readdir(videosDir, { withFileTypes: true });
			const videoFiles = entries
				.filter((entry) => entry.isFile() && VIDEO_EXTS.has(path.extname(entry.name).toLowerCase()))
				.map((entry) => entry.name)
				.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

			folderItems = videoFiles.map((file, idx) => {
				const src = `/assets/work/videos/${encodeURIComponent(file)}`;
				return {
					id: String(idx + 1),
					type: 'video',
					video: src,
					url: src,
					title: formatVideoTitle(file)
				};
			});
		} catch {
			// Ignore directory read error and fall back to configured gallery
		}

		const combined = [...folderItems, ...externalItems];
		if (combined.length > 0) {
			project.gallery = combined;
		}
	}

	return { project };
}
