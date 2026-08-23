import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import type { HostToast } from '@giftmk/opendraw-host'
import { clearHost, setHost } from '@giftmk/opendraw-host'
import type { TuiPluginApi } from '@opencode-ai/plugin/tui'
import { openBrowser } from '@/open-browser'

type ActiveEditor = { sessionID: string; url: string; close: () => void }

// Node caches ES modules by URL, so the Nitro entry can only be imported once per process.
let activeEditor: ActiveEditor | undefined

const freePort = async (): Promise<number> =>
	new Promise((resolve, reject) => {
		const server = createServer()
		server.unref()
		server.on('error', reject)
		server.listen(0, '127.0.0.1', () => {
			const address = server.address()
			server.close(() => {
				if (address && typeof address === 'object') resolve(address.port)
				else
					reject(
						new Error(
							'Could not allocate a free port for the opendraw editor.',
						),
					)
			})
		})
	})

// The build step copies packages/editor/.output into dist/editor, a sibling of the built tui.js.
const editorEntryPath = () =>
	fileURLToPath(new URL('./editor/server/index.mjs', import.meta.url))

export type StartEditorOutcome =
	| 'opened'
	| 'refocused'
	| 'blocked-by-other-session'

export const startEditor = async (
	api: TuiPluginApi,
	activeSessionID: string,
	workspaceDir: string,
	deckDir: string,
): Promise<StartEditorOutcome> => {
	if (activeEditor?.sessionID === activeSessionID) {
		openBrowser(activeEditor.url)
		return 'refocused'
	}

	if (activeEditor) {
		openBrowser(activeEditor.url)
		return 'blocked-by-other-session'
	}

	const host = '127.0.0.1'
	const port = await freePort()

	const close = () => {
		if (activeEditor?.sessionID !== activeSessionID) return
		activeEditor = undefined
		clearHost()
	}

	setHost({
		deckDir,
		workspaceDir,
		appendPrompt: async (text) => {
			const result = await api.client.tui.appendPrompt({ text })
			if (result.error)
				throw new Error(
					'OpenCode could not add the opendraw deck to the prompt.',
				)
		},
		notify: (toast: HostToast) => api.ui.toast(toast),
		close,
	})

	process.env.HOST = host
	process.env.PORT = String(port)
	await import(editorEntryPath())

	const url = `http://${host}:${port}`
	activeEditor = { sessionID: activeSessionID, url, close }
	api.lifecycle.onDispose(close)
	openBrowser(url)
	return 'opened'
}
