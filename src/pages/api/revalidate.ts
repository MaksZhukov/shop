import { timingSafeEqual } from 'crypto';
import { NextApiRequest, NextApiResponse } from 'next';

const REVALIDATE_TOKEN = process.env.REVALIDATE_TOKEN;

const isValidToken = (token: unknown) => {
	if (!REVALIDATE_TOKEN || typeof token !== 'string') {
		return false;
	}
	const expected = Buffer.from(REVALIDATE_TOKEN);
	const actual = Buffer.from(token);
	return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const PAGES = [
	'/',
	'/404',
	'/500',
	'/autocomises',
	'/car-dismantling-photos',
	'/company-photo',
	'/vacancies',
	'/service-stations',
	'/profile',
	'/installment-plan',
	'/how-to-get-to',
	'/guarantee',
	'/favorites',
	'/delivery',
	'/contacts',
	'/buyback-cars',
	'/privacy',
	'/sitemap'
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	const headerValue = req.headers['x-revalidate-token'];
	const token = Array.isArray(headerValue) ? headerValue[0] : headerValue;
	if (!isValidToken(token)) {
		return res.status(401).json({ message: 'Invalid token' });
	}
	const { pagePath } = req.query;
	if (typeof pagePath !== 'string' || !/^(\*|\/\S*)$/.test(pagePath)) {
		return res.status(400).json({ message: 'pagePath must be "*" or start with "/"' });
	}
	try {
		if (pagePath === '*') {
			await Promise.all(PAGES.map((page) => res.revalidate(page)));
		} else {
			await res.revalidate(pagePath);
		}
		return res.json({ revalidated: true });
	} catch (err) {
		return res.status(500).send('Error revalidating');
	}
}