import { describe, expect, it } from 'vitest'
import {
	addFrame,
	createDeck,
	createFrame,
	duplicateFrame,
	firstFrame,
	removeFrame,
	updateFrame,
} from '@/lib/deck'

describe('createDeck', () => {
	it('begins with one editable frame', () => {
		const deck = createDeck()

		expect(deck.frames).toHaveLength(1)
		expect(deck.frames[0]?.title).toBe('Frame 1')
	})
})

describe('createFrame', () => {
	it('numbers the title and gives an independent id and scene', () => {
		const deck = createDeck()
		const next = createFrame(2)

		expect(next.title).toBe('Frame 2')
		expect(next.id).not.toBe(deck.frames[0]?.id)
		expect(next.scene).not.toBe(deck.frames[0]?.scene)
	})
})

describe('addFrame', () => {
	it('appends a new frame without disturbing existing ones', () => {
		const deck = createDeck()

		const next = addFrame(deck)

		expect(next.frames).toHaveLength(2)
		expect(next.frames[0]?.id).toBe(deck.frames[0]?.id)
		expect(next.frames[1]?.title).toBe('Frame 2')
	})
})

describe('removeFrame', () => {
	it('removes the frame matching the given id, not a positional index', () => {
		const deck = addFrame(createDeck())
		const [first, second] = deck.frames
		if (!first || !second) throw new Error('expected two frames')

		const next = removeFrame(deck, first.id)

		expect(next.frames).toHaveLength(1)
		expect(next.frames[0]?.id).toBe(second.id)
	})

	it('refuses to remove the last remaining frame', () => {
		const deck = createDeck()

		const next = removeFrame(deck, firstFrame(deck).id)

		expect(next).toBe(deck)
	})
})

describe('duplicateFrame', () => {
	it('inserts a copy directly after the source frame, keyed by id', () => {
		const deck = addFrame(createDeck())
		const first = deck.frames[0]
		if (!first) throw new Error('expected a frame')

		const next = duplicateFrame(deck, first.id)

		expect(next.frames).toHaveLength(3)
		expect(next.frames[1]?.title).toBe('Frame 1 copy')
		expect(next.frames[1]?.id).not.toBe(first.id)
	})

	it('is a no-op for an id that is not in the deck', () => {
		const deck = createDeck()

		const next = duplicateFrame(deck, 'missing-id')

		expect(next).toBe(deck)
	})
})

describe('updateFrame', () => {
	it('patches only the targeted frame', () => {
		const deck = addFrame(createDeck())
		const [first, second] = deck.frames
		if (!first || !second) throw new Error('expected two frames')

		const next = updateFrame(deck, first.id, { title: 'Renamed' })

		expect(next.frames[0]?.title).toBe('Renamed')
		expect(next.frames[1]?.title).toBe(second.title)
	})
})
