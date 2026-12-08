import getConfig from 'next/config';

const { serverRuntimeConfig, publicRuntimeConfig } = getConfig();

// Internal backend URLs only exist on the server (serverRuntimeConfig is empty
// in the browser); client-side calls fall back to the public backend URL.
export const getRandomBackendLocalUrl = (): string => {
	const backendUrls: string[] | undefined = serverRuntimeConfig?.backendLocalUrls;
	if (!backendUrls?.length) {
		return publicRuntimeConfig.backendUrl;
	}
	return backendUrls[Math.floor(Math.random() * backendUrls.length)];
};
