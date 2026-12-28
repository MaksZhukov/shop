import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';
import { createRequestContainer } from 'app/di/app.container';
import { CarService, type Car } from 'entities/car';
import { Image, Typography, WhiteBox } from 'shared/ui';
import type { NextPage } from 'next';
import { getPageProps } from 'shared/utils/pagePropsUtils';

interface Props {
	page: Car;
}

const formatDate = (value?: Date | string) => {
	if (!value) {
		return undefined;
	}
	return new Date(value).toLocaleDateString('ru-RU');
};

const CarPage: NextPage<Props> = ({ page }) => {
	const title = page.name || [page.brand?.name, page.model?.name].filter(Boolean).join(' ');
	const rows = [
		{ title: 'Марка', value: page.brand?.name },
		{ title: 'Модель', value: page.model?.name },
		{ title: 'Поколение', value: page.generation?.name },
		{ title: 'Тип кузова', value: page.bodyStyle },
		{ title: 'Коробка', value: page.transmission },
		{ title: 'Двигатель', value: page.engine },
		{ title: 'Тип топлива', value: page.fuel },
		{ title: 'Объём', value: page.volume?.name },
		{ title: 'Год', value: page.manufactureDate ? new Date(page.manufactureDate).getFullYear() : undefined },
		{ title: 'Дата поставки', value: formatDate(page.deliveryDate) },
		{ title: 'Пробег', value: page.mileage }
	].filter((row) => row.value !== undefined && row.value !== null && row.value !== '');

	return (
		<Box sx={{ py: 2 }}>
			<Typography component='h1' variant='h5' sx={{ mb: 2 }}>
				{title}
			</Typography>
			<Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
				<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, flex: 1 }}>
					{(page.images || []).map((image) => (
						<Image
							key={image.id}
							title={image.caption}
							src={image.url}
							alt={image.alternativeText || title}
							width={360}
							height={270}
							style={{ objectFit: 'cover', width: '100%', maxWidth: 360, height: 'auto' }}
						/>
					))}
				</Box>
				<WhiteBox sx={{ flex: 1, p: 2 }}>
					<Table>
						<TableBody>
							{rows.map((row) => (
								<TableRow key={row.title}>
									<TableCell sx={{ border: 'none', p: 1 }}>{row.title}</TableCell>
									<TableCell sx={{ border: 'none', p: 1, textAlign: 'right' }}>{row.value}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</WhiteBox>
			</Box>
		</Box>
	);
};

export default CarPage;

export const getServerSideProps = getPageProps(undefined, async (context) => {
	const slug = context.params?.slug as string;
	const car = (await createRequestContainer().get(CarService).fetchCar(slug)).data.data;

	if (!car) {
		return { notFound: true };
	}

	return {
		props: {
			page: car,
			breadcrumbs: [
				{ text: 'Главная', href: '/' },
				{ text: 'Авто в разбор', href: '/awaiting-cars' },
				{ text: car.name || slug, href: `/awaiting-cars/${slug}` }
			]
		}
	};
});
