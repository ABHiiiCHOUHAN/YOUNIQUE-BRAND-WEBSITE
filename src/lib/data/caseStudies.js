export const CASE_STUDIES = {
	1: {
		caseCode: 'CASE 01',
		client: 'KINETIC LABS',
		title: 'AI ROBOTICS REBRAND',
		metricValue: '+310% BRAND RECALL',
		metricSub: '$18M SERIES A',
		type: 'brand'
	},
	2: {
		caseCode: 'CASE 02',
		client: 'VELOCE FINTECH',
		title: 'TREASURY WEB SYSTEM',
		metricValue: '+64% DEMO CONVERSIONS',
		metricSub: 'FIRST 30 DAYS',
		type: 'digital'
	},
	7: {
		caseCode: 'CASE 03',
		client: 'SOLA BOTANICALS',
		title: 'LAUNCH SOCIAL ENGINE',
		metricValue: '2.4M ORGANIC VIEWS',
		metricSub: '42K FOLLOWERS',
		type: 'social'
	},
	8: {
		caseCode: 'CASE 04',
		client: 'AERO AUDIO',
		title: 'FLAGSHIP LAUNCH FILM',
		metricValue: '78% WATCH COMPLETION',
		metricSub: 'PAID + ORGANIC',
		type: 'video'
	},
	9: {
		caseCode: 'CASE 05',
		client: 'MONO DESIGN WEEK',
		title: 'A1 FESTIVAL POSTERS',
		metricValue: '1,500 PRINTS SOLD OUT',
		metricSub: 'LIMITED EDITION',
		type: 'print'
	},
	10: {
		caseCode: 'CASE 06',
		client: 'NORDIC COFFEE CO.',
		title: 'ESPRESSO CGI SYSTEM',
		metricValue: '$45K SHOOT SAVED',
		metricSub: '3X PDP TIME',
		type: '3d'
	},
	11: {
		caseCode: 'CASE 07',
		client: 'VERVE MATCHA',
		title: 'TIN & COLLECTOR BOX',
		metricValue: '140+ RETAIL DOORS',
		metricSub: 'IN 60 DAYS',
		type: 'packaging'
	}
};

export function getCaseStudy(projectId) {
	return CASE_STUDIES[Number(projectId)] || null;
}
