import { getHost } from '@giftmk/opendraw-host'
import { createMiddleware } from '@tanstack/react-start'
import { getDevHost } from '@/server/dev-host'

const resolveHost = () => {
	try {
		return getHost()
	} catch {
		return getDevHost()
	}
}

export const withHost = createMiddleware({ type: 'function' }).server(
	async ({ next }) => next({ context: { host: resolveHost() } }),
)
