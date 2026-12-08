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
	}
};

module.exports = withBundleAnalyzer(nextConfig);
