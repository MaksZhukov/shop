import axios from 'axios';
import getConfig from 'next/config';

declare global {
	interface Window {
		grecaptcha?: {
			ready: (callback: () => void) => void;
			execute: (siteKey: string, options: { action: string }) => Promise<string>;
		};
	}
}

const SCRIPT_URL = 'https://www.google.com/recaptcha/api.js?render=';

let scriptPromise: Promise<void> | null = null;

const getSiteKey = (): string | undefined => getConfig()?.publicRuntimeConfig?.recaptchaSiteKey;

const loadScript = (siteKey: string): Promise<void> => {
	if (!scriptPromise) {
		scriptPromise = new Promise<void>((resolve, reject) => {
			const script = document.createElement('script');
			script.src = SCRIPT_URL + encodeURIComponent(siteKey);
			script.async = true;
			script.onload = () => resolve();
			script.onerror = () => {
				// allow a retry on the next call, e.g. after a network blip
				scriptPromise = null;
				reject(new Error('reCAPTCHA script failed to load'));
			};
			document.head.appendChild(script);
		});
	}
	return scriptPromise;
};

class RecaptchaService {
	// Start loading early (e.g. when the auth form opens), so submit doesn't wait for the script.
	static preload() {
		const siteKey = getSiteKey();
		if (typeof window === 'undefined' || !siteKey) {
			return;
		}
		loadScript(siteKey).catch(() => {});
	}

	// Strapi rejects login and register without a token, so every submit asks for a fresh one.
	static async getToken(action: string): Promise<string | undefined> {
		const siteKey = getSiteKey();
		if (typeof window === 'undefined' || !siteKey) {
			return undefined;
		}
		await loadScript(siteKey);
		const { grecaptcha } = window;
		if (!grecaptcha) {
			return undefined;
		}
		await new Promise<void>((resolve) => grecaptcha.ready(resolve));
		return grecaptcha.execute(siteKey, { action });
	}

	static isRecaptchaError(err: unknown): boolean {
		return axios.isAxiosError(err) && err.response?.data?.error?.message === 'reCAPTCHA failed';
	}
}

export default RecaptchaService;
