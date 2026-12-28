import { Box, Button, FormHelperText, Link, OutlinedInput, Typography } from '@mui/material';
import { ChangeEvent, FormEvent, useState } from 'react';
import type { ModalAuthFormProps } from '../types';
import { AuthFormHeader, PasswordInput } from '../shared';
import { GoogleIcon } from 'shared/icons';
import { backendUrl } from 'shared/services/EnvService';
import { useAuthRegisterForm } from '../hooks';
import { getEmailValidationError } from '../lib/emailValidation';

interface AuthRegisterFormProps extends ModalAuthFormProps {
	onChangeModalOpened: (value: boolean) => void;
	onLoginSuccess?: () => Promise<void>;
}

export const AuthRegisterForm = ({
	isLoading,
	onChangeType,
	onChangeIsLoading,
	onChangeModalOpened,
	onLoginSuccess,
	email,
	setEmail
}: AuthRegisterFormProps) => {
	const { step, password, setPassword, handleEmailStepSubmit, handlePasswordSubmit } = useAuthRegisterForm({
		onChangeIsLoading,
		email,
		setEmail,
		onChangeModalOpened,
		onLoginSuccess
	});
	const [emailError, setEmailError] = useState<string | null>(null);
	const [passwordError, setPasswordError] = useState<string | null>(null);

	const handleEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
		const error = getEmailValidationError(email);
		if (error) {
			event.preventDefault();
			setEmailError(error);
			return;
		}
		setEmailError(null);
		handleEmailStepSubmit(event);
	};

	const handlePasswordFormSubmit = (event: FormEvent<HTMLFormElement>) => {
		if (!password) {
			event.preventDefault();
			setPasswordError('Введите пароль');
			return;
		}
		setPasswordError(null);
		handlePasswordSubmit(event);
	};

	if (step === 'password') {
		return (
            <>
                <AuthFormHeader title='Введите пароль' />
                <form noValidate onSubmit={handlePasswordFormSubmit}>
					<PasswordInput
						fullWidth
						disabled={isLoading}
						name='password'
						size='medium'
						sx={{ marginBottom: passwordError ? 0.5 : 1.5 }}
						onChange={(e: ChangeEvent<HTMLInputElement>) => {
							setPassword(e.target.value);
							if (passwordError) {
								setPasswordError(null);
							}
						}}
						value={password}
						placeholder='Введите пароль'
					/>
					{passwordError && (
						<FormHelperText error sx={{ mb: 1.5 }}>
							{passwordError}
						</FormHelperText>
					)}
					<Button disabled={isLoading} variant='contained' type='submit' fullWidth>
						Продолжить
					</Button>
					<Box
                        sx={{
                            textAlign: 'center',
                            mt: 1.5
                        }}>
						<Link
                            component='button'
                            type='button'
                            variant='body2'
                            onClick={() => onChangeType('forgot')}
                            sx={{
                                color: 'text.secondary',
                                cursor: 'pointer'
                            }}>
							Забыли пароль?
						</Link>
					</Box>
				</form>
            </>
        );
	}

	return (
        <Box>
            <AuthFormHeader title='Войдите или создайте профиль' />
            <Button fullWidth variant='outlined' href={`${backendUrl}/api/connect/google`} startIcon={<GoogleIcon />}>
				Продолжить с Google
			</Button>
            <Typography
                variant='body2'
                sx={{
                    color: 'custom.text-muted',
                    textAlign: 'center',
                    my: 1.5
                }}>
				или
			</Typography>
            <form noValidate onSubmit={handleEmailSubmit}>
				<OutlinedInput
					fullWidth
					disabled={isLoading}
					name='email'
					size='medium'
					type='email'
					autoComplete='email'
					sx={{ marginBottom: emailError ? 0.5 : 1.5 }}
					onChange={(e: ChangeEvent<HTMLInputElement>) => {
						setEmail(e.target.value);
						if (emailError) {
							setEmailError(null);
						}
					}}
					value={email}
					placeholder='Электронная почта'
				/>
				{emailError && (
					<FormHelperText error sx={{ mb: 1.5 }}>
						{emailError}
					</FormHelperText>
				)}
				<Button fullWidth variant='contained' type='submit' disabled={isLoading}>
					Продолжить
				</Button>
			</form>
            <Typography
                variant='body2'
                sx={{
                    mt: 0.5,
                    color: 'text.secondary',
                    textAlign: 'center'
                }}>
				Нажимая на кнопку, вы соглашаетесь с{' '}
				<Link href='/privacy' sx={{
                    color: 'info.main'
                }}>
					Условиями обработки персональных данных
				</Link>
			</Typography>
        </Box>
    );
};

export default AuthRegisterForm;
