import axios from 'axios';
import { useSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import { useLogin } from '../../../useLogin';
import { useDI } from '../../../user.di';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

type AuthStep = 'email' | 'password';

interface UseAuthRegisterFormProps {
	onChangeIsLoading: (value: boolean) => void;
	onChangeModalOpened: (value: boolean) => void;
	onLoginSuccess?: () => Promise<void>;
	email: string;
	setEmail: (email: string) => void;
}

export const useAuthRegisterForm = ({
	onChangeIsLoading,
	onChangeModalOpened,
	onLoginSuccess,
	email,
	setEmail
}: UseAuthRegisterFormProps) => {
	const [step, setStep] = useState<AuthStep>('email');
	const [password, setPassword] = useState('');
	const login = useLogin();
	const { userService } = useDI();
	const { enqueueSnackbar } = useSnackbar();
	const { executeRecaptcha } = useGoogleReCaptcha();

	const handleEmailStepSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setStep('password');
	};

	// Strapi rejects register and local login without a reCAPTCHA token, and each token can be
	// verified only once, so every request asks for a fresh one.
	const getRecaptchaToken = async (action: string) => (executeRecaptcha ? executeRecaptcha(action) : undefined);

	const isRecaptchaError = (err: unknown) =>
		axios.isAxiosError(err) && err.response?.data?.error?.message === 'reCAPTCHA failed';

	// An existing email fails registration: Strapi reports it as 400 "already taken" (500 on the
	// current server, where the error class doesn't map to a 400). Either way, log the user in instead.
	const isEmailTaken = (err: unknown) =>
		axios.isAxiosError(err) &&
		(err.response?.status === 500 ||
			(err.response?.status === 400 && /already taken/i.test(err.response?.data?.error?.message ?? '')));

	const showRecaptchaError = () =>
		enqueueSnackbar('Не удалось пройти проверку reCAPTCHA. Обновите страницу и попробуйте снова', {
			variant: 'error'
		});

	const handlePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		onChangeIsLoading(true);
		try {
			await userService.register(email, password, await getRecaptchaToken('register'));
			enqueueSnackbar('Вы успешно зарегистрировались', { variant: 'success' });
			setEmail('');
			setPassword('');
			setStep('email');
		} catch (err) {
			if (isRecaptchaError(err)) {
				showRecaptchaError();
			} else if (isEmailTaken(err)) {
				try {
					await login(email, password, await getRecaptchaToken('login'));
					if (onLoginSuccess) {
						await onLoginSuccess();
					}
					onChangeModalOpened(false);
					enqueueSnackbar('Вы успешно вошли в систему', { variant: 'success' });
				} catch (loginErr) {
					if (isRecaptchaError(loginErr)) {
						showRecaptchaError();
					} else {
						enqueueSnackbar('Неверные данные', { variant: 'error' });
					}
				}
			}
		} finally {
			onChangeIsLoading(false);
		}
	};

	return {
		step,
		email,
		setEmail,
		password,
		setPassword,
		handleEmailStepSubmit,
		handlePasswordSubmit
	};
};
