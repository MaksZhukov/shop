import { api } from 'api';
import RecaptchaService from 'services/RecaptchaService';

// Strapi rejects emails from the storefront without a reCAPTCHA token,
// so every send asks for a fresh one. `action` shows up in the reCAPTCHA admin console.
export const send = async (subject: string, html: string, action: string, to?: string) => {
	const recaptchaToken = await RecaptchaService.getToken(action);
	return api.post('/email', { to, subject, html, recaptchaToken });
};
