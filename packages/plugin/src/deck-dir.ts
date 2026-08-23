import { join } from 'node:path'
import type { TuiPluginApi } from '@opencode-ai/plugin/tui'

export type DeckLocation = { workspaceDir: string; deckDir: string }

export const sessionID = (api: TuiPluginApi): string | undefined => {
	const route = api.route.current
	if (route.name !== 'session' || !route.params) return undefined
	return typeof route.params.sessionID === 'string'
		? route.params.sessionID
		: undefined
}

export const resolveDeckLocation = (
	api: TuiPluginApi,
	activeSessionID: string,
): DeckLocation => {
	const workspaceDir = api.state.path.worktree || api.state.path.directory
	if (!workspaceDir)
		throw new Error(
			'OpenCode workspace paths are still loading. Try /draw again.',
		)

	const deckKey = `giftmk.draw.deck.${activeSessionID}`
	const deckID = api.kv.get<string>(deckKey, crypto.randomUUID())
	api.kv.set(deckKey, deckID)

	return {
		workspaceDir,
		deckDir: join(workspaceDir, '.opencode', 'drawings', deckID),
	}
}
