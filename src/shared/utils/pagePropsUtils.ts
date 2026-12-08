import type { ApiResponse } from 'shared/api/types';
import { AxiosError, AxiosResponse } from 'axios';
import { UAParser } from 'ua-parser-js';
import { GetServerSidePropsContext, GetServerSidePropsResult } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

type DeviceType = 'desktop' | 'mobile';

const getDeviceType = (userAgent?: string): DeviceType => {
	if (!userAgent) return 'desktop';

	const parser = new UAParser(userAgent);
	const deviceType = parser.getDevice().type;

	return deviceType === 'mobile' || deviceType === 'tablet' ? 'mobile' : 'desktop';
};

// How long an error redirect from getStaticProps stays cached before Next tries the page again.
const ERROR_REDIRECT_REVALIDATE_SECONDS = 60;

const handleErrorRedirect = (status: number): GetServerSidePropsResult<Record<string, object>> | null => {
	switch (status) {
		case 404:
			return { redirect: { destination: '/404', permanent: false } };
		case 500:
			return { redirect: { destination: '/500', permanent: false } };
		case 301:
		case 302:
			return { redirect: { destination: '/', permanent: status === 301 } };
		default:
			return null;
	}
};

export const getPageProps = <TPage = unknown>(
	fetchPage?: () => Promise<AxiosResponse<ApiResponse<TPage>>>,
	fetchAdditional?: (
		context: GetServerSidePropsContext,
		deviceType: DeviceType
	) => Promise<GetServerSidePropsResult<Record<string, object | number | string>>>
) => {
	return async (context: GetServerSidePropsContext): Promise<GetServerSidePropsResult<Record<string, object>>> => {
		const deviceType = getDeviceType(context?.req?.headers['user-agent']);

		let result: any = { props: {} };

		try {
			const fetchFunctions = [
				fetchPage ? fetchPage() : Promise.resolve({ props: {} }),
				...(fetchAdditional ? [fetchAdditional(context, deviceType)] : [])
			];

			const responses = await Promise.all(fetchFunctions);
			const [pageResponse, additionalResponse] = responses;

			if (additionalResponse) {
				result = additionalResponse;
			}

			if (fetchPage && pageResponse && 'data' in pageResponse && pageResponse.data.data) {
				result.props.page = pageResponse.data.data;
			}

			return result;
		} catch (error) {
			// getStaticProps gets no request; getServerSideProps always does.
			const isStatic = !context?.req;
			const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
			const status = error instanceof AxiosError ? error.response?.status : undefined;
			const isNotFound = status === 404;

			// When an ISR page fails to regenerate (backend restarting, a timeout), throw: Next keeps
			// serving the last good page and tries again on a later request. Returning a redirect here
			// instead would replace the page with it, and a redirect without `revalidate` stays cached
			// until the server restarts.
			if (isStatic && !isBuild && !isNotFound) {
				throw error;
			}

			const redirect = (status && handleErrorRedirect(status)) || {
				redirect: { destination: '/500', permanent: false }
			};

			// During the build there is no earlier page to fall back to, so cache the redirect only
			// briefly; the page is generated again on a request after it expires.
			if (!isStatic) {
				return redirect;
			}
			const cachedBriefly = { ...redirect, revalidate: ERROR_REDIRECT_REVALIDATE_SECONDS };
			return cachedBriefly;
		}
	};
};
