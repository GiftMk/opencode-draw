import { describe, expect, it } from 'vitest'
import { createDeck } from '@/lib/deck'
import { hasSceneChanged, normalizeDeck, persistScene } from '@/lib/scene'

describe('persistScene', () => {
	it('keeps only the allowlisted appState fields, dropping the runtime collaborators collection', () => {
		const scene = persistScene({
			elements: [],
			files: {},
			appState: { collaborators: new Map(), theme: 'light', scrollX: 40 },
		})

		expect(scene.appState).toEqual({ theme: 'light' })
	})
})

describe('normalizeDeck', () => {
	it('strips a previously serialized collaborators object from every frame', () => {
		const deck = createDeck()
		const frame = deck.frames[0]
		if (!frame) throw new Error('expected a frame')
		frame.scene.appState = { collaborators: {}, theme: 'dark' } as never

		const normalized = normalizeDeck(deck)

		expect(normalized.frames[0]?.scene.appState).toEqual({ theme: 'dark' })
	})
})

describe('hasSceneChanged', () => {
	it('reports no change when every element keeps the same version and versionNonce', () => {
		const previous = { elements: [{ id: 'a', version: 1, versionNonce: 100 }] }
		const next = { elements: [{ id: 'a', version: 1, versionNonce: 100 }] }

		expect(hasSceneChanged(previous, next)).toBe(false)
	})

	it('reports a change when an element version increments', () => {
		const previous = { elements: [{ id: 'a', version: 1, versionNonce: 100 }] }
		const next = { elements: [{ id: 'a', version: 2, versionNonce: 101 }] }

		expect(hasSceneChanged(previous, next)).toBe(true)
	})
})
