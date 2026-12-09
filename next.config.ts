import type { NextConfig } from 'next';
import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
	enabled: process.env.ANALYZE === 'true'
});

const nextConfig: NextConfig = {
	logging: {
		incomingRequests: true,
		fetches: {
			fullUrl: true,
			hmrRefreshes: true
		}
	},
	productionBrowserSourceMaps: true,
	reactStrictMode: true,
	images: {
		remotePatterns: JSON.parse(process.env.REMOTE_PATTERNS || '[]'),
		minimumCacheTTL: 60000,
		qualities: [50, 60, 70, 80, 90, 100],
		dangerouslyAllowLocalIP: true
	},
	experimental: {
		largePageDataBytes: 200 * 1500
	},
	async headers() {
		return [
			{
				source: '/:path*',
				headers: [
					{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
					{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
					{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
					// MUI/emotion inject inline styles, so CSP starts report-only.
					// Review violation reports, tighten, then switch the header name
					// to 'Content-Security-Policy' to enforce.
					{
						key: 'Content-Security-Policy-Report-Only',
						value: [
							"default-src 'self'",
							"script-src 'self'",
							"style-src 'self' 'unsafe-inline'",
							"img-src 'self' data: blob: https:",
							"font-src 'self' data:",
							"connect-src 'self' https:",
							"frame-ancestors 'self'",
							"object-src 'none'",
							"base-uri 'self'"
						].join('; ')
					}
				]
			}
		];
	}
};

export default bundleAnalyzer(nextConfig);
