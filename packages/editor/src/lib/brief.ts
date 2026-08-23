import type { DeckEntity } from '@/lib/schemas'

export type FrameExport = { frameId: string; imagePath: string }

export const formatBrief = (
	deck: DeckEntity,
	exports: FrameExport[],
	deckPath: string,
): string => {
	const exportByFrameId = new Map(exports.map((item) => [item.frameId, item]))

	const frameLines = deck.frames.map((frame, index) => {
		const label = frame.description
			? `${frame.title} - ${frame.description}`
			: frame.title
		const image = exportByFrameId.get(frame.id)
		const imageLine = image ? `\n   Image: ${image.imagePath}` : ''
		return `${index + 1}. ${label}${imageLine}`
	})

	return [
		'I created an opendraw deck for this discussion.',
		`Editable deck: ${deckPath}`,
		...frameLines,
	].join('\n\n')
}
