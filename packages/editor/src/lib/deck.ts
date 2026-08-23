import type { DeckEntity, FrameEntity, SceneEntity } from '@/lib/schemas'

export const createScene = (): SceneEntity => ({
	elements: [],
	appState: {},
	files: {},
})

export const createFrame = (number: number): FrameEntity => ({
	id: crypto.randomUUID(),
	title: `Frame ${number}`,
	description: '',
	scene: createScene(),
})

export const createDeck = (): DeckEntity => {
	const now = new Date().toISOString()
	return {
		id: crypto.randomUUID(),
		createdAt: now,
		updatedAt: now,
		frames: [createFrame(1)],
	}
}

export const firstFrame = (deck: DeckEntity): FrameEntity => {
	const frame = deck.frames[0]
	if (!frame) throw new Error('A deck must always have at least one frame.')
	return frame
}

export const addFrame = (deck: DeckEntity): DeckEntity => ({
	...deck,
	updatedAt: new Date().toISOString(),
	frames: [...deck.frames, createFrame(deck.frames.length + 1)],
})

export const removeFrame = (deck: DeckEntity, frameId: string): DeckEntity => {
	if (deck.frames.length === 1) return deck
	return {
		...deck,
		updatedAt: new Date().toISOString(),
		frames: deck.frames.filter((frame) => frame.id !== frameId),
	}
}

export const duplicateFrame = (
	deck: DeckEntity,
	frameId: string,
): DeckEntity => {
	const index = deck.frames.findIndex((frame) => frame.id === frameId)
	const source = deck.frames[index]
	if (!source) return deck

	const copy: FrameEntity = {
		...source,
		id: crypto.randomUUID(),
		title: `${source.title} copy`,
	}
	const frames = [
		...deck.frames.slice(0, index + 1),
		copy,
		...deck.frames.slice(index + 1),
	]
	return { ...deck, updatedAt: new Date().toISOString(), frames }
}

export const updateFrame = (
	deck: DeckEntity,
	frameId: string,
	changes: Partial<Pick<FrameEntity, 'title' | 'description'>>,
): DeckEntity => ({
	...deck,
	updatedAt: new Date().toISOString(),
	frames: deck.frames.map((frame) =>
		frame.id === frameId ? { ...frame, ...changes } : frame,
	),
})

export const setFrameScene = (
	deck: DeckEntity,
	frameId: string,
	scene: SceneEntity,
): DeckEntity => ({
	...deck,
	updatedAt: new Date().toISOString(),
	frames: deck.frames.map((frame) =>
		frame.id === frameId ? { ...frame, scene } : frame,
	),
})
