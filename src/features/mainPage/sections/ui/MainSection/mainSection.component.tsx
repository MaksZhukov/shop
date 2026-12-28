import { Box } from '@mui/material';
import type { PageMain } from 'entities/page';
import { SearchForm } from './searchForm.component';
import { Banners } from 'shared/ui/Banners';

interface MainSectionProps {
	banner?: PageMain['banner'];
	bannerMobile?: PageMain['bannerMobile'];
}

export const MainSection: React.FC<MainSectionProps> = ({ banner, bannerMobile }) => {
	return (
        <Box
            sx={{
                mb: 5,
                minHeight: { xs: 'auto', md: 446 },
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 2
            }}>
            <SearchForm />
            <Banners banner={banner} bannerMobile={bannerMobile} />
        </Box>
    );
};
