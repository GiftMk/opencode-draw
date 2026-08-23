import { createDeck, createFrame } from '@/lib/deck'
import type { DeckEntity, FrameEntity } from '@/lib/schemas'

export const createTestFrame = (
	overrides: Partial<FrameEntity> = {},
): FrameEntity => ({
	...createFrame(1),
	...overrides,
})

export const createTestDeck = (
	overrides: Partial<DeckEntity> = {},
): DeckEntity => ({
	...createDeck(),
	...overrides,
})
