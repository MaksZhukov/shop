const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getEmailValidationError = (email: string): string | null => {
	const value = email.trim();
	if (!value) {
		return 'Введите электронную почту';
	}
	if (!EMAIL_PATTERN.test(value)) {
		return 'Введите корректный адрес электронной почты';
	}
	return null;
};
