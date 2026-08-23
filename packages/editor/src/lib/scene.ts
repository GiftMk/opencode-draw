import {
	type DeckEntity,
	type SceneEntity,
	sceneAppStateSchema,
} from '@/lib/schemas'

type RawScene = {
	elements: readonly Record<string, unknown>[]
	appState: Record<string, unknown>
	files: Record<string, unknown>
}

// Parsing against the allowlisted schema drops Excalidraw's runtime-only appState fields, collaborators included.
export const persistScene = (scene: RawScene): SceneEntity => ({
	elements: [...scene.elements] as SceneEntity['elements'],
	appState: sceneAppStateSchema.parse(scene.appState),
	files: { ...scene.files } as SceneEntity['files'],
})

export const normalizeDeck = (deck: DeckEntity): DeckEntity => ({
	...deck,
	frames: deck.frames.map((frame) => ({
		...frame,
		scene: persistScene(frame.scene),
	})),
})

const sceneFingerprint = (scene: Pick<SceneEntity, 'elements'>): string =>
	scene.elements
		.map(
			(element) =>
				`${String(element.id)}:${String(element.version)}:${String(element.versionNonce)}`,
		)
		.join('|')

// version/versionNonce only change on real edits, unlike Excalidraw's onChange which also fires on pointer/selection moves.
export const hasSceneChanged = (
	previous: Pick<SceneEntity, 'elements'>,
	next: Pick<SceneEntity, 'elements'>,
): boolean => sceneFingerprint(previous) !== sceneFingerprint(next)
