import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addFrame, createDeck } from '@/lib/deck'
import {
	readDeckQuery,
	writeDeckQuery,
	writeExportsQuery,
} from '@/server/deck.server'

let deckDir: string

beforeEach(async () => {
	deckDir = await mkdtemp(join(tmpdir(), 'opendraw-'))
})

afterEach(async () => {
	await rm(deckDir, { recursive: true, force: true })
})

describe('readDeckQuery', () => {
	it('returns a fresh deck when no deck.json exists yet', async () => {
		const deck = await readDeckQuery(deckDir)

		expect(deck.frames).toHaveLength(1)
	})

	it('falls back to a fresh deck when the file is malformed JSON', async () => {
		await writeFile(join(deckDir, 'deck.json'), 'not json')

		const deck = await readDeckQuery(deckDir)

		expect(deck.frames).toHaveLength(1)
	})
})

describe('writeDeckQuery', () => {
	it('persists the deck to deck.json and strips runtime appState fields', async () => {
		const deck = createDeck()
		const frame = deck.frames[0]
		if (!frame) throw new Error('expected a frame')
		frame.scene.appState = { collaborators: {}, theme: 'dark' } as never

		await writeDeckQuery(deckDir, deck)

		const saved = JSON.parse(await readFile(join(deckDir, 'deck.json'), 'utf8'))
		expect(saved.frames[0].scene.appState).toEqual({ theme: 'dark' })
	})
})

describe('writeExportsQuery', () => {
	it('numbers exported files by the frame position in the deck, not export order', async () => {
		const deck = addFrame(createDeck())
		const [first, second] = deck.frames
		if (!first || !second) throw new Error('expected two frames')

		const files = await writeExportsQuery(deckDir, deck, [
			{ frameId: second.id, png: Buffer.from('b'), svg: '<svg/>' },
			{ frameId: first.id, png: Buffer.from('a'), svg: '<svg/>' },
		])

		const imagePathByFrameId = new Map(
			files.map((file) => [file.frameId, file.imagePath]),
		)
		expect(imagePathByFrameId.get(first.id)).toContain(`01-${first.id}`)
		expect(imagePathByFrameId.get(second.id)).toContain(`02-${second.id}`)
	})

	it('falls back to the raw frame id when the export has no matching frame in the deck', async () => {
		const deck = createDeck()

		const files = await writeExportsQuery(deckDir, deck, [
			{ frameId: 'orphan-id', png: Buffer.from('x'), svg: '<svg/>' },
		])

		expect(files[0]?.imagePath).toContain('orphan-id.png')
		expect(files[0]?.imagePath).not.toContain('00-')
	})
})
