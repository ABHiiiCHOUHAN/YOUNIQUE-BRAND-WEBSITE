export const SERVICE_THEMES = {
	1: {
		name: 'Brand Identity',
		folder: '#E8E2D6',
		accent: '#E8E2D6',
		onAccent: '#111111',
		accentInkLight: '#1C1C1C',
		accentInkDark: '#F5EFE6',
		tintLight: 'rgba(28, 28, 28, 0.06)',
		tintDark: 'rgba(255, 250, 244, 0.1)',
		borderLight: '#1C1C1C',
		borderDark: '#E8E2D6'
	},
	2: {
		name: 'Digital Experiences',
		folder: '#5375D1',
		accent: '#4768C4',
		onAccent: '#FFFFFF',
		accentInkLight: '#3655B0',
		accentInkDark: '#7D9BF0',
		tintLight: 'rgba(83, 117, 209, 0.1)',
		tintDark: 'rgba(83, 117, 209, 0.16)',
		borderLight: '#3655B0',
		borderDark: '#6A8AE0'
	},
	7: {
		name: 'Social Media Management',
		folder: '#FFF602',
		accent: '#FFF602',
		onAccent: '#111111',
		accentInkLight: '#7A7000',
		accentInkDark: '#FFF602',
		tintLight: 'rgba(255, 246, 2, 0.14)',
		tintDark: 'rgba(255, 246, 2, 0.11)',
		borderLight: '#7A7000',
		borderDark: '#FFF602'
	},
	8: {
		name: 'Video Editing',
		folder: '#6BDAC9',
		accent: '#6BDAC9',
		onAccent: '#111111',
		accentInkLight: '#0F7668',
		accentInkDark: '#6BDAC9',
		tintLight: 'rgba(107, 218, 201, 0.14)',
		tintDark: 'rgba(107, 218, 201, 0.12)',
		borderLight: '#0F7668',
		borderDark: '#6BDAC9'
	},
	9: {
		name: 'Graphics & Print',
		folder: '#6FC1E3',
		accent: '#6FC1E3',
		onAccent: '#111111',
		accentInkLight: '#126D94',
		accentInkDark: '#6FC1E3',
		tintLight: 'rgba(111, 193, 227, 0.14)',
		tintDark: 'rgba(111, 193, 227, 0.12)',
		borderLight: '#126D94',
		borderDark: '#6FC1E3'
	},
	10: {
		name: '3D Models',
		folder: '#FFFAF4',
		accent: '#F3ECE1',
		onAccent: '#111111',
		accentInkLight: '#1C1C1C',
		accentInkDark: '#F5EDE2',
		tintLight: 'rgba(28, 28, 28, 0.06)',
		tintDark: 'rgba(255, 250, 244, 0.1)',
		borderLight: '#1C1C1C',
		borderDark: '#FFFAF4'
	},
	11: {
		name: 'Packaging Design',
		folder: '#B39DDB',
		accent: '#B39DDB',
		onAccent: '#111111',
		accentInkLight: '#5E4396',
		accentInkDark: '#C7B6E8',
		tintLight: 'rgba(179, 157, 219, 0.15)',
		tintDark: 'rgba(179, 157, 219, 0.14)',
		borderLight: '#5E4396',
		borderDark: '#B39DDB'
	}
};

export function getServiceTheme(id) {
	return SERVICE_THEMES[Number(id)] || SERVICE_THEMES[7];
}
