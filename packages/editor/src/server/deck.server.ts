import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createDeck } from '@/lib/deck'
import { normalizeDeck } from '@/lib/scene'
import { type DeckEntity, deckSchema } from '@/lib/schemas'

const deckFilePath = (deckDir: string) => path.join(deckDir, 'deck.json')

export const readDeckQuery = async (deckDir: string): Promise<DeckEntity> => {
	try {
		const raw = await readFile(deckFilePath(deckDir), 'utf8')
		return normalizeDeck(deckSchema.parse(JSON.parse(raw)))
	} catch {
		return createDeck()
	}
}

export const writeDeckQuery = async (
	deckDir: string,
	deck: DeckEntity,
): Promise<DeckEntity> => {
	const normalized = normalizeDeck(deck)
	await mkdir(deckDir, { recursive: true })
	await writeFile(
		deckFilePath(deckDir),
		`${JSON.stringify(normalized, null, 2)}\n`,
	)
	return normalized
}

export type FrameFile = { frameId: string; png: Buffer; svg: string }
export type FrameImage = { frameId: string; imagePath: string }

export const writeExportsQuery = async (
	deckDir: string,
	deck: DeckEntity,
	files: FrameFile[],
): Promise<FrameImage[]> => {
	const exportsDir = path.join(deckDir, 'frames')
	await mkdir(exportsDir, { recursive: true })
	const frameIndexById = new Map(
		deck.frames.map((frame, index) => [frame.id, index]),
	)

	return await Promise.all(
		files.map(async (file) => {
			const index = frameIndexById.get(file.frameId)
			const prefix =
				index === undefined
					? file.frameId
					: `${String(index + 1).padStart(2, '0')}-${file.frameId}`
			const imagePath = path.join(exportsDir, `${prefix}.png`)
			await writeFile(imagePath, file.png)
			await writeFile(path.join(exportsDir, `${prefix}.svg`), file.svg)
			return { frameId: file.frameId, imagePath }
		}),
	)
}
