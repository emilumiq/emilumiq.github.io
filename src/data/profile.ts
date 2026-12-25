export const profile = {
	name: 'emily 🌸',
	fullName: 'Emily Aster',
	avatarUrl: 'https://github.com/emilumiq.png?size=160',
	intro: [
		"Hi! I'm Emily Aster",
		"In my free time I watch anime, tv shows, cartoons, movies and more.",
	],
};

export type LinkItem = {
	label: string;
	url: string;
	icon: string;
};

export const links: LinkItem[] = [
	{ label: 'Telegram blog', url: 'https://t.me/+1gd8fQTSZYAxYjhi', icon: 'telegram' },
	{ label: 'DM @emilumiq', url: 'https://t.me/emilumiq', icon: 'telegram' },
];

export const watchlist = {
	title: 'watching now',
	limit: 8,
};

export const reading = {
	title: 'reading now',
	limit: 8,
};
