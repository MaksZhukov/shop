import 'reflect-metadata';
import { injectable } from 'inversify';
import { api } from 'shared/api';

export const EMAIL_API = Symbol('EmailApi');

@injectable()
export class EmailApi {
	send(subject: string, html: string, recaptchaToken?: string, to?: string) {
		return api.post('/email', { to, subject, html, recaptchaToken });
	}
}

export const emailApi = new EmailApi();

