import { Box, Button, FormHelperText, Link, OutlinedInput } from '@mui/material';
import { ChangeEvent, FormEvent, useState } from 'react';
import type { ModalAuthFormProps } from '../types';
import { AuthFormHeader } from '../shared';
import { useForgotForm } from '../hooks';
import { getEmailValidationError } from '../lib/emailValidation';

const submitButtonSx = {
	marginBottom: 1.5,
	bgcolor: 'grey.900',
	'&:hover': { bgcolor: 'grey.800' }
} as const;

export const ForgotForm = ({
	isLoading,
	onChangeIsLoading,
	onChangeType,
	email,
	setEmail,
	onChangeModalOpened
}: ModalAuthFormProps) => {
	const { handleSubmit } = useForgotForm({ onChangeIsLoading, email, setEmail, onChangeModalOpened });
	const [emailError, setEmailError] = useState<string | null>(null);

	const handleEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
		const error = getEmailValidationError(email);
		if (error) {
			event.preventDefault();
			setEmailError(error);
			return;
		}
		setEmailError(null);
		void handleSubmit(event);
	};

	return (
        <Box>
            <AuthFormHeader title='Ссылка для сброса пароля будет отправлена на указанную почту' />
            <form noValidate onSubmit={handleEmailSubmit}>
				<OutlinedInput
					fullWidth
					disabled={isLoading}
					name='email'
					type='email'
					autoComplete='email'
					size='medium'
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
				<Button disabled={isLoading} variant='contained' type='submit' fullWidth sx={submitButtonSx}>
					Сбросить пароль
				</Button>
			</form>
            <Box sx={{
                textAlign: 'center'
            }}>
				<Link
                    component='button'
                    type='button'
                    variant='body2'
                    onClick={() => onChangeType('auth')}
                    sx={{
                        color: 'text.primary',
                        cursor: 'pointer'
                    }}>
					Войти
				</Link>
			</Box>
        </Box>
    );
};

export default ForgotForm;
