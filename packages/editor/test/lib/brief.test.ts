import { describe, expect, it } from 'vitest'
import { formatBrief } from '@/lib/brief'
import { addFrame, createDeck } from '@/lib/deck'

describe('formatBrief', () => {
	it('numbers frames by their position in the deck and links each image by frame id', () => {
		const deck = addFrame(createDeck())
		const [first, second] = deck.frames
		if (!first || !second) throw new Error('expected two frames')

		const brief = formatBrief(
			deck,
			[
				{ frameId: second.id, imagePath: 'frames/02-b.png' },
				{ frameId: first.id, imagePath: 'frames/01-a.png' },
			],
			'deck.json',
		)

		const lines = brief.split('\n\n')
		expect(lines[2]).toBe(`1. ${first.title}\n   Image: frames/01-a.png`)
		expect(lines[3]).toBe(`2. ${second.title}\n   Image: frames/02-b.png`)
	})

	it('omits the image line for a frame with no matching export instead of guessing a path', () => {
		const deck = createDeck()
		const frame = deck.frames[0]
		if (!frame) throw new Error('expected a frame')

		const brief = formatBrief(deck, [], 'deck.json')

		expect(brief).toContain(`1. ${frame.title}`)
		expect(brief).not.toContain('Image:')
	})

	it('appends the description when present', () => {
		const deck = createDeck()
		const frame = deck.frames[0]
		if (!frame) throw new Error('expected a frame')
		frame.description = 'A sketch of the login flow'

		const brief = formatBrief(deck, [], 'deck.json')

		expect(brief).toContain(`1. ${frame.title} - ${frame.description}`)
	})
})
