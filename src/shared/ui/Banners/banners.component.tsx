import { Box, useMediaQuery, useTheme } from '@mui/material';
import type { Image as ImageType } from 'shared/api/types';
import { Image } from 'shared/ui';
import { getUrlByMinFormat } from 'shared/utils/imageUtils';

interface BannersProps {
	banner?: ImageType;
	bannerMobile?: ImageType;
}

export const Banners: React.FC<BannersProps> = ({ banner, bannerMobile }) => {
	const theme = useTheme();
	const isMobile = useMediaQuery(theme.breakpoints.down('md'));
	const image = isMobile ? bannerMobile || banner : banner || bannerMobile;

	if (!image) {
		return null;
	}

	return (
		<Box
			sx={{
				flex: { xs: 'none', md: '1' },
				height: { xs: 234, md: '446px' },
				overflow: 'hidden',
				borderRadius: 2,
				position: 'relative'
			}}
		>
			<Image
				title={image.caption}
				src={getUrlByMinFormat(image, isMobile ? 'small' : 'large')}
				alt={image.alternativeText || image.caption || ''}
				width={image.width || 800}
				height={image.height || 446}
				style={{
					objectFit: 'cover',
					width: '100%',
					height: '100%'
				}}
			/>
		</Box>
	);
};
