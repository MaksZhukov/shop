const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true'
});

const nextConfig = {
	productionBrowserSourceMaps: false,
	poweredByHeader: false,
	reactStrictMode: false,
	...(process.env.PAGES ? { pageExtensions: ['dev.tsx'] } : {}),
	// internal hostnames stay on the server; the browser only gets backendUrl
	serverRuntimeConfig: {
		backendLocalUrls: JSON.parse(process.env.BACKEND_LOCAL_URLS)
	},
	publicRuntimeConfig: {
		backendUrl: process.env.BACKEND_URL,
		emailFEErrors: process.env.EMAIL_FE_ERRORS,
		recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY
	},
	images: {
		remotePatterns: JSON.parse(process.env.REMOTE_PATTERNS),
		minimumCacheTTL: 60000
	},
	experimental: {
		largePageDataBytes: 200 * 1000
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

module.exports = withBundleAnalyzer(nextConfig);
