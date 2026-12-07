export const CASE_STUDIES = {
	1: {
		client: 'KINETIC LABS',
		title: 'Rebranding an AI Robotics Pioneer',
		result: '+310% brand recall & $18M Series A close',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'brand'
	},
	2: {
		client: 'VELOCE FINTECH',
		title: 'Next-Gen Treasury Dashboard & Web',
		result: '+64% demo conversions in first 30 days',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'digital'
	},
	7: {
		client: 'SOLA BOTANICALS',
		title: 'Product Launch Social Ecosystem',
		result: '2.4M organic views & 42K new followers',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'social'
	},
	8: {
		client: 'AERO AUDIO',
		title: 'Flagship Headphone Launch Film',
		result: '78% average watch completion across paid & organic',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'video'
	},
	9: {
		client: 'MONO DESIGN WEEK',
		title: 'Festival Poster Series & Exhibition Guide',
		result: 'Sold-out 1,500 limited-edition print run',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'print'
	},
	10: {
		client: 'NORDIC COFFEE CO.',
		title: 'Espresso Machine CGI & Exploded View',
		result: 'Saved $45K in studio photography & 3x PDP time-on-page',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: '3d'
	},
	11: {
		client: 'VERVE MATCHA',
		title: 'Tin Canister & Collector Box System',
		result: 'Stocked in 140+ specialty retailers within 60 days',
		summary:
			'Crafted end-to-end by our senior multidisciplinary team with weekly transparent sprint reviews.',
		type: 'packaging'
	}
};

export function getCaseStudy(projectId) {
	return CASE_STUDIES[Number(projectId)] || null;
}
