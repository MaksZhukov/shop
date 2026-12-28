import { Box, Button, OutlinedInput } from '@mui/material';
import { createRequestContainer } from 'app/di/app.container';
import { BrandService, type Brand } from 'entities/brand';
import { CarOnPartsService, type CarOnParts } from 'entities/carOnParts';
import { EmailService } from 'entities/email';
import { ModelService, type Model } from 'entities/model';
import { PageService, type PageBuybackCars } from 'entities/page';
import { Image, ReactMarkdown, Typography } from 'shared/ui';
import { API_MAX_LIMIT } from 'shared/api/constants';
import { createModuleInjector } from 'shared/di';
import { getPageProps } from 'shared/utils/pagePropsUtils';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { useSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import type { NextPage } from 'next';

interface Props {
	page: PageBuybackCars;
	brands: Brand[];
	cars: CarOnParts[];
}

export const inject = createModuleInjector([EmailService, ModelService]);

const stripHighlight = (value?: string) => value?.replaceAll('<highlight>', '').replaceAll('</highlight>', '') ?? '';

const BuybackCars: NextPage<Props> = ({ page, brands, cars }) => {
	const emailService = inject(EmailService);
	const modelService = inject(ModelService);
	const { executeRecaptcha } = useGoogleReCaptcha();
	const { enqueueSnackbar } = useSnackbar();
	const [brandSlug, setBrandSlug] = useState('');
	const [models, setModels] = useState<Model[]>([]);
	const [modelName, setModelName] = useState('');
	const [year, setYear] = useState('');
	const [phone, setPhone] = useState('');
	const [isSending, setIsSending] = useState(false);

	const handleBrandChange = async (slug: string) => {
		setBrandSlug(slug);
		setModelName('');
		if (!slug) {
			setModels([]);
			return;
		}
		const response = await modelService.fetchModels({
			filters: { brand: { slug } },
			pagination: { limit: API_MAX_LIMIT }
		});
		setModels(response.data.data);
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setIsSending(true);
		try {
			const recaptchaToken = executeRecaptcha ? await executeRecaptcha('buyback') : undefined;
			const brandName = brands.find((item) => item.slug === brandSlug)?.name ?? brandSlug;
			await emailService.send(
				'Запрос на выкуп авто',
				`<b>Телефон</b>: ${phone} <br /><b>Марка</b>: ${brandName} <br /><b>Модель</b>: ${modelName} <br /><b>Год</b>: ${year} <br />`,
				recaptchaToken,
				'buyback'
			);
			enqueueSnackbar('Ваша заявка успешно отправлена', { variant: 'success' });
			setBrandSlug('');
			setModelName('');
			setYear('');
			setPhone('');
			setModels([]);
		} catch {
			enqueueSnackbar('Произошла какая-то ошибка при отправке, обратитесь в поддержку', { variant: 'error' });
		}
		setIsSending(false);
	};

	return (
		<Box sx={{ py: 2 }}>
			<Typography component='h1' variant='h4' sx={{ mb: 2 }}>
				{stripHighlight(page.h1) || 'Выкуп авто'}
			</Typography>
			{page.mainBackgroundImage && (
				<Image
					title={page.mainBackgroundImage.caption}
					src={page.mainBackgroundImage.url}
					alt={page.mainBackgroundImage.alternativeText}
					width={1200}
					height={420}
					style={{ width: '100%', height: 'auto', objectFit: 'cover', marginBottom: 24 }}
				/>
			)}
			<Box
				component='form'
				onSubmit={handleSubmit}
				sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxWidth: 420, mb: 4 }}
			>
				<Typography variant='h6'>Оценить автомобиль</Typography>
				<Box component='select' required value={brandSlug} onChange={(event) => void handleBrandChange(event.target.value)} sx={{ p: 1.5 }}>
					<option value=''>Выберите марку</option>
					{brands.map((brand) => (
						<option key={brand.id} value={brand.slug}>
							{brand.name}
						</option>
					))}
				</Box>
				<Box
					component='select'
					required
					disabled={!brandSlug}
					value={modelName}
					onChange={(event) => setModelName(event.target.value)}
					sx={{ p: 1.5 }}
				>
					<option value=''>Выберите модель</option>
					{models.map((model) => (
						<option key={model.id} value={model.name}>
							{model.name}
						</option>
					))}
				</Box>
				<OutlinedInput required value={year} onChange={(event) => setYear(event.target.value)} placeholder='Год выпуска' />
				<OutlinedInput required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder='Ваш телефон' />
				<Button type='submit' variant='contained' disabled={isSending}>
					Оставить заявку
				</Button>
			</Box>
			<Typography variant='h5' sx={{ mb: 2 }}>
				{page.weProvideTitle}
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
				{(page.weProvide || []).map((item) => (
					<Box key={item.title} sx={{ width: { xs: '100%', md: '30%' }, textAlign: 'center' }}>
						{item.image && (
							<Image
								title={item.image.caption}
								src={item.image.url}
								alt={item.image.alternativeText}
								width={100}
								height={100}
							/>
						)}
						<Typography variant='h6'>{item.title}</Typography>
						<Typography color='text.secondary'>{item.description}</Typography>
					</Box>
				))}
			</Box>
			<Typography variant='h5' sx={{ mb: 2 }}>
				{stripHighlight(page.purchasedCarsTitle)}
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
				{cars.map((car) => {
					const name = `${car.brand?.name ?? ''} ${car.model?.name ?? ''}`.trim();
					return (
						<Box key={car.id} sx={{ width: { xs: '50%', md: '25%' }, textAlign: 'center' }}>
							<Image
								title={name}
								src={car.images?.[0]?.url}
								alt={name}
								width={263}
								height={207}
								style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
							/>
							<Typography>{name}</Typography>
							<Typography variant='h6'>{car.price} руб</Typography>
						</Box>
					);
				})}
			</Box>
			<Typography variant='h5' sx={{ mb: 1 }}>
				{stripHighlight(page.advantagesTitle)}
			</Typography>
			{(page.advantages || '').split('\n').map((item) => (
				<Typography key={item}>{item}</Typography>
			))}
			<Typography variant='h5' sx={{ mt: 4, mb: 2 }}>
				{stripHighlight(page.buyAnyCarsTitle)}
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
				{(page.anyCarsAfter || []).map((item) => (
					<Box key={item.title} sx={{ width: { xs: '50%', md: '33%' }, textAlign: 'center' }}>
						{item.image && (
							<Image title={item.image.caption} src={item.image.url} alt={item.image.alternativeText} width={100} height={100} />
						)}
						<Typography variant='h6'>{item.title}</Typography>
						<Typography variant='body2'>{item.description}</Typography>
					</Box>
				))}
			</Box>
			<Typography variant='h5' sx={{ mb: 2 }}>
				{page.sellCarTitle}
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
				{(page.sellSteps || []).map((item) => (
					<Box key={item.title} sx={{ width: { xs: '100%', md: '30%' } }}>
						<Typography variant='h4'>{item.title}</Typography>
						<Typography>{item.description}</Typography>
					</Box>
				))}
			</Box>
			<ReactMarkdown content={page.applicationLeftText} />
			<Typography variant='h5' sx={{ mt: 4, mb: 1 }}>
				{page.whyWeTitle}
			</Typography>
			{(page.whyWe || '').split('\n').map((item) => (
				<Typography key={item}>{item}</Typography>
			))}
		</Box>
	);
};

export default BuybackCars;

export const getStaticProps = getPageProps(undefined, async () => {
	const container = createRequestContainer();
	const [page, brands, cars] = await Promise.all([
		container.get(PageService).fetchPage<PageBuybackCars>('buyback-car', {
			populate: [
				'seo',
				'mainBackgroundImage',
				'mainBackgroundLeftImage',
				'weProvide.image',
				'advantagesRightImage',
				'anyCarsAfter.image',
				'sellSteps',
				'sellImage',
				'whyWeLeftImage'
			]
		})(),
		container.get(BrandService).fetchBrands({
			sort: 'name',
			pagination: { limit: API_MAX_LIMIT }
		}),
		container.get(CarOnPartsService).fetchCarsOnParts({
			pagination: { limit: 10 },
			populate: ['brand', 'model', 'images']
		})
	]);

	return {
		props: {
			page: page.data.data,
			brands: brands.data.data,
			cars: cars.data.data,
			breadcrumbs: [
				{ text: 'Главная', href: '/' },
				{ text: 'Выкуп авто', href: '/buyback-cars' }
			]
		},
		revalidate: 60
	};
});
