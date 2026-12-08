import getConfig from 'next/config';

const { serverRuntimeConfig, publicRuntimeConfig } = getConfig();

// Internal backend URLs only exist on the server. In the browser
// (serverRuntimeConfig is empty there) the public backend URL is used; on the
// server a missing list is a misconfiguration, so fail instead of silently
// sending all SSR traffic through the public, rate-limited URL.
export const getRandomBackendLocalUrl = (): string => {
	if (typeof window !== 'undefined') {
		return publicRuntimeConfig.backendUrl;
	}
	const backendUrls: string[] | undefined = serverRuntimeConfig?.backendLocalUrls;
	if (!backendUrls?.length) {
		throw new Error('BACKEND_LOCAL_URLS is empty');
	}
	return backendUrls[Math.floor(Math.random() * backendUrls.length)];
};
