export type HostToast = {
	variant: 'success' | 'info' | 'warning' | 'error'
	title: string
	message: string
}

export type DrawHost = {
	deckDir: string
	workspaceDir: string
	appendPrompt: (text: string) => Promise<void>
	notify: (toast: HostToast) => void
	close: () => void
}

const HOST_KEY = Symbol.for('giftmk.opendraw.host')

type GlobalWithHost = typeof globalThis & { [HOST_KEY]?: DrawHost }

export const setHost = (host: DrawHost) => {
	;(globalThis as GlobalWithHost)[HOST_KEY] = host
}

export const clearHost = () => {
	;(globalThis as GlobalWithHost)[HOST_KEY] = undefined
}

export const getHost = (): DrawHost => {
	const host = (globalThis as GlobalWithHost)[HOST_KEY]
	if (!host)
		throw new Error(
			'No opendraw host is set for this process. Call setHost() before serving the editor.',
		)
	return host
}
