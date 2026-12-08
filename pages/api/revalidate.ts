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
	// Header is preferred (kept out of access logs); the query parameter is
	// still accepted until every backend instance sends the header.
	const token = req.headers['x-revalidate-token'] ?? req.query.revalidateToken;
	if (!isValidToken(token)) {
		return res.status(401).json({ message: 'Invalid token' });
	}
	try {
		if (typeof req.query.pagePath === 'string' && /^(\*|\/\S*)$/.test(req.query.pagePath)) {
			if (req.query.pagePath === '*') {
				await Promise.all(PAGES.map((page) => res.revalidate(page)));
			} else {
				await res.revalidate(req.query.pagePath);
			}
		}
		return res.json({ revalidated: true });
	} catch (err) {
		return res.status(500).send('Error revalidating');
	}
}
