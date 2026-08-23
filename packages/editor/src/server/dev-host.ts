import path from 'node:path'
import type { DrawHost } from '@giftmk/opendraw-host'

let devHost: DrawHost | undefined

export const getDevHost = (): DrawHost => {
	devHost ??= {
		deckDir: path.resolve(process.cwd(), '.opendraw-dev'),
		workspaceDir: process.cwd(),
		appendPrompt: async (text) => {
			console.info('[opendraw:dev] appendPrompt\n%s', text)
		},
		notify: (toast) => {
			console.info(
				'[opendraw:dev] %s: %s — %s',
				toast.variant,
				toast.title,
				toast.message,
			)
		},
		close: () => {},
	}
	return devHost
}
