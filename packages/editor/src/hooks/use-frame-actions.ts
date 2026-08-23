import { addFrame, duplicateFrame, removeFrame, updateFrame } from '@/lib/deck'
import type { DeckEntity, FrameEntity } from '@/lib/schemas'

type MutateDeck = (deck: DeckEntity) => void

export const useFrameActions = (deck: DeckEntity, mutate: MutateDeck) => {
	const handleAddFrame = () => {
		const next = addFrame(deck)
		mutate(next)
		return next.frames[next.frames.length - 1]?.id
	}

	const handleRemoveFrame = (frameId: string) => {
		if (deck.frames.length === 1) return undefined
		const index = deck.frames.findIndex((frame) => frame.id === frameId)
		const next = removeFrame(deck, frameId)
		mutate(next)
		return (next.frames[Math.max(0, index - 1)] ?? next.frames[0])?.id
	}

	const handleDuplicateFrame = (frameId: string) => {
		const next = duplicateFrame(deck, frameId)
		if (next === deck) return undefined
		const index = next.frames.findIndex((frame) => frame.id === frameId)
		mutate(next)
		return next.frames[index + 1]?.id
	}

	const handleUpdateFrame = (
		frameId: string,
		changes: Partial<Pick<FrameEntity, 'title' | 'description'>>,
	) => {
		mutate(updateFrame(deck, frameId, changes))
	}

	return {
		handleAddFrame,
		handleRemoveFrame,
		handleDuplicateFrame,
		handleUpdateFrame,
	}
}
