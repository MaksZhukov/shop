import { Box, Pagination, PaginationItem } from '@mui/material';
import { createRequestContainer } from 'app/di/app.container';
import { CarService, type Car } from 'entities/car';
import { CarItem } from 'entities/carOnParts';
import { PageService, type DefaultPage } from 'entities/page';
import type { ApiResponse } from 'shared/api/types';
import { API_DEFAULT_LIMIT } from 'shared/api/constants';
import { Typography } from 'shared/ui';
import type { NextPage } from 'next';
import NextLink from 'next/link';
import { getPageProps } from 'shared/utils/pagePropsUtils';

interface Props {
	page: DefaultPage;
	cars: ApiResponse<Car[]>;
}

const AwaitingCars: NextPage<Props> = ({ page, cars }) => {
	const pageCount = cars.meta.pagination?.pageCount ?? 0;
	const currentPage = cars.meta.pagination?.page ?? 1;

	const getPageHref = (nextPage: number) => {
		const safePage = Math.min(Math.max(nextPage, 1), Math.max(pageCount, 1));
		return safePage === 1 ? '/awaiting-cars' : `/awaiting-cars?page=${safePage}`;
	};

	return (
		<Box sx={{ py: 2 }}>
			<Typography component='h1' variant='h5' sx={{ mb: 2 }}>
				{page.seo?.h1 || 'Авто в разбор'}
			</Typography>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					gap: 1
				}}
			>
				{cars.data.map((car) => (
					<Box key={car.id} sx={{ width: { xs: '100%', sm: '50%', md: '33.33%', lg: '25%' } }}>
						<CarItem data={car} href={`/awaiting-cars/${car.slug}`} width={280} />
					</Box>
				))}
			</Box>
			{cars.data.length === 0 && (
				<Typography sx={{ mt: 2 }}>Сейчас нет автомобилей в поступлении</Typography>
			)}
			{pageCount > 1 && (
				<Pagination
					sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}
					page={currentPage}
					count={pageCount}
					renderItem={(params) =>
						params.page === null || params.disabled || params.page < 1 ? (
							<PaginationItem {...params} />
						) : (
							<NextLink shallow href={getPageHref(params.page)}>
								<PaginationItem {...params} />
							</NextLink>
						)
					}
				/>
			)}
		</Box>
	);
};

export default AwaitingCars;

export const getServerSideProps = getPageProps(undefined, async (context) => {
	const container = createRequestContainer();
	const pageNumber = context.query.page ? +context.query.page : 1;
	const [page, cars] = await Promise.all([
		container.get(PageService).fetchPage('awaiting-car')(),
		container.get(CarService).fetchCars({
			populate: ['images', 'brand', 'model', 'generation', 'volume'],
			pagination: { page: pageNumber, pageSize: API_DEFAULT_LIMIT },
			sort: ['createdAt:desc']
		})
	]);

	return {
		props: {
			page: page.data.data,
			cars: cars.data,
			breadcrumbs: [
				{ text: 'Главная', href: '/' },
				{ text: 'Авто в разбор', href: '/awaiting-cars' }
			]
		}
	};
});
