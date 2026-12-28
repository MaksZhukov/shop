import { List, ListItem } from '@mui/material';
import { Link, Typography } from 'shared/ui';
import { getPageProps } from 'shared/utils/pagePropsUtils';

const links = [
	{ href: '/', label: 'Главная' },
	{ href: '/spare-parts', label: 'Запчасти' },
	{ href: '/spare-parts/ksp-dvigatel', label: 'Двигатели' },
	{ href: '/spare-parts/ksp-kpp-avtomaticheskaya-akpp', label: 'Коробки передач' },
	{ href: '/tires', label: 'Шины' },
	{ href: '/wheels', label: 'Диски' },
	{ href: '/cabins', label: 'Салоны' },
	{ href: '/awaiting-cars', label: 'Авто в разбор' },
	{ href: '/buyback-cars', label: 'Выкуп авто' },
	{ href: '/car-dismantling-photos', label: 'Фото разбора' },
	{ href: '/about', label: 'О компании' },
	{ href: '/payment', label: 'Оплата' },
	{ href: '/delivery', label: 'Доставка' },
	{ href: '/guarantee', label: 'Возврат' },
	{ href: '/reviews', label: 'Отзывы' },
	{ href: '/articles', label: 'Новости' },
	{ href: '/contacts', label: 'Контакты' },
	{ href: '/how-to-get-to', label: 'Как доехать' },
	{ href: '/company-photo', label: 'Фото компании' },
	{ href: '/vacancies', label: 'Вакансии' },
	{ href: '/installment-plan', label: 'Рассрочка' },
	{ href: '/service-stations', label: 'СТО' },
	{ href: '/autocomises', label: 'Автокомиссы' },
	{ href: '/privacy', label: 'Политика конфиденциальности' }
];

const SiteMap = () => {
	return (
		<>
			<Typography component='h1' variant='h5' sx={{ mb: 2, textAlign: 'center' }}>
				Карта сайта
			</Typography>
			<List sx={{ listStyle: 'initial', pl: 3 }}>
				{links.map((item) => (
					<ListItem key={item.href} sx={{ display: 'list-item', py: 0.5 }}>
						<Link href={item.href}>{item.label}</Link>
					</ListItem>
				))}
			</List>
		</>
	);
};

export default SiteMap;

export const getStaticProps = getPageProps(undefined, async () => ({
	props: {
		page: {
			seo: {
				title: 'Карта сайта',
				description: 'Наша карта сайта',
				keywords: 'карта сайта'
			}
		},
		breadcrumbs: [
			{ text: 'Главная', href: '/' },
			{ text: 'Карта сайта', href: '/sitemap' }
		]
	}
}));
