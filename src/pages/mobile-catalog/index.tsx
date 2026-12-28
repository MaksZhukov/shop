import { createRequestContainer } from 'app/di/app.container';
import { getPageProps } from 'shared/utils/pagePropsUtils';
import { Banners } from 'shared/ui/Banners';
import { Box, Typography } from '@mui/material';
import { Benefits, BenefitsInjector } from 'features/benefits';
import { SparePartService } from 'entities/sparePart';
import { PageService, type PageMain } from 'entities/page';
import { KindSparePartService, type KindSparePartWithSparePartsCount } from 'entities/kindSparePart';
import { createModuleInjector } from 'shared/di';
import { useQuery } from '@tanstack/react-query';
import { ChevronRightIcon } from 'shared/icons/ChevronRightIcon';
import { useState } from 'react';

interface Props {
	sparePartsTotal: number;
	banner?: PageMain['banner'];
	bannerMobile?: PageMain['bannerMobile'];
}

export const inject = createModuleInjector([KindSparePartService, SparePartService]);

export default function MobileCatalog({ sparePartsTotal, banner, bannerMobile }: Props) {
	const sparePartService = inject(SparePartService);
	const [selectedCategory, setSelectedCategory] = useState<KindSparePartWithSparePartsCount | null>(null);
	const kindSparePartService = inject(KindSparePartService);

	const { data: kindSpareParts } = useQuery({
		queryKey: ['catalogCategories', selectedCategory?.id],
		enabled: true,
		placeholderData: (prev) => prev,
		queryFn: () =>
			kindSparePartService.fetchKindSpareParts<KindSparePartWithSparePartsCount>({
				pagination: { limit: 15, start: selectedCategory ? Math.floor(Math.random() * 100) : 0 },
				populate: { spareParts: { count: true } }
			})
	});

	const handleCategoryClick = (item: KindSparePartWithSparePartsCount) => () => {
		setSelectedCategory(item);
	};

	return (
        <Box
            sx={{
                bgcolor: 'white',
                ml: -2,
                mr: -2,
                py: 2,
                pl: 2
            }}>
            <BenefitsInjector value={{ sparePartService }}>
                <Benefits view='carousel' />
            </BenefitsInjector>
            <Box
                sx={{
                    mt: 2,
                    pr: 2
                }}>
				<Box sx={{
                    mb: 2
                }}>
					{kindSpareParts?.data.data.map((item) => (
						<Box
                            key={item.id}
                            onClick={handleCategoryClick(item)}
                            sx={{
                                px: 1,
                                py: 1,
                                borderRadius: 2,
                                display: 'flex',
                                gap: 0.5,
                                alignItems: 'center',
                                cursor: 'pointer',
                                ':hover': { bgcolor: 'custom.bg-surface-3' }
                            }}>
							<Typography variant='body1' sx={{
                                fontWeight: 500
                            }}>
								{item.name}
							</Typography>
							<Typography
                                variant='body1'
                                sx={{
                                    flex: 1,
                                    color: 'custom.text-muted'
                                }}>
								{item.spareParts.count?.toLocaleString()}
							</Typography>
							<Box>
								<ChevronRightIcon></ChevronRightIcon>
							</Box>
						</Box>
					))}
				</Box>
				<Banners banner={banner} bannerMobile={bannerMobile} />
			</Box>
        </Box>
    );
}

export const getServerSideProps = getPageProps(undefined, async (context, deviceTypeResult) => {
	if (deviceTypeResult === 'desktop') {
		return {
			redirect: {
				destination: '/',
				permanent: false
			}
		};
	}

	const container = createRequestContainer();
	const [{ data }, page] = await Promise.all([
		container.get(SparePartService).fetchSpareParts({
			pagination: { limit: 0 },
			filters: {
				sold: false
			}
		}),
		container.get(PageService).fetchPage<PageMain>('main', { populate: ['banner', 'bannerMobile'] })()
	]);

	const sparePartsTotal = data.meta?.pagination?.total ?? 0;

	return {
		props: {
			sparePartsTotal,
			...(page.data.data.banner ? { banner: page.data.data.banner } : {}),
			...(page.data.data.bannerMobile ? { bannerMobile: page.data.data.bannerMobile } : {})
		}
	};
});
