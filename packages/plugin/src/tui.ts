import type { TuiPlugin, TuiPluginModule } from '@opencode-ai/plugin/tui'
import { resolveDeckLocation, sessionID } from '@/deck-dir'
import { startEditor } from '@/editor-server'

const OUTCOME_TOAST = {
	opened: {
		variant: 'info' as const,
		title: 'Draw opened',
		message: 'The frame editor is open in your browser.',
	},
	refocused: {
		variant: 'info' as const,
		title: 'Draw already open',
		message: 'Reopened your existing canvas.',
	},
	'blocked-by-other-session': {
		variant: 'warning' as const,
		title: 'opendraw is already open',
		message:
			'Only one canvas can be open at a time. Close it before starting another session.',
	},
}

const tui: TuiPlugin = async (api) => {
	api.keymap.registerLayer({
		commands: [
			{
				name: 'draw.open',
				title: 'Draw frames',
				category: 'Plugin',
				namespace: 'palette',
				slashName: 'draw',
				async run() {
					const activeSessionID = sessionID(api)
					if (!activeSessionID) {
						api.ui.toast({
							variant: 'warning',
							title: 'Open a chat first',
							message: '/draw needs an active OpenCode session.',
						})
						return
					}
					try {
						const { workspaceDir, deckDir } = resolveDeckLocation(
							api,
							activeSessionID,
						)
						const outcome = await startEditor(
							api,
							activeSessionID,
							workspaceDir,
							deckDir,
						)
						api.ui.toast(OUTCOME_TOAST[outcome])
					} catch (error) {
						api.ui.toast({
							variant: 'error',
							title: 'Draw could not open',
							message: error instanceof Error ? error.message : 'Unknown error',
						})
					}
				},
			},
		],
	})
}

export default { id: 'giftmk.draw', tui } satisfies TuiPluginModule & {
	id: string
}
