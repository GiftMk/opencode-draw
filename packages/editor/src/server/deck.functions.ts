import path from 'node:path'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { formatBrief } from '@/lib/brief'
import { deckSchema } from '@/lib/schemas'
import {
	readDeckQuery,
	writeDeckQuery,
	writeExportsQuery,
} from '@/server/deck.server'
import { withHost } from '@/server/middleware'

export const getDeckFn = createServerFn({ method: 'GET' })
	.middleware([withHost])
	.handler(async ({ context }) => readDeckQuery(context.host.deckDir))

export const saveDeckFn = createServerFn({ method: 'POST' })
	.middleware([withHost])
	.validator(deckSchema)
	.handler(async ({ data, context }) =>
		writeDeckQuery(context.host.deckDir, data),
	)

const submitDeckSchema = z.object({
	deck: deckSchema,
	exports: z.array(
		z.object({
			frameId: z.uuid(),
			png: z.base64(),
			svg: z.string(),
		}),
	),
})

export const submitDeckFn = createServerFn({ method: 'POST' })
	.middleware([withHost])
	.validator(submitDeckSchema)
	.handler(async ({ data, context }) => {
		const { host } = context
		const deck = await writeDeckQuery(host.deckDir, data.deck)
		const files = data.exports.map((item) => ({
			frameId: item.frameId,
			png: Buffer.from(item.png, 'base64'),
			svg: item.svg,
		}))
		const exports = await writeExportsQuery(host.deckDir, deck, files)

		const deckPath = path.relative(
			host.workspaceDir,
			path.join(host.deckDir, 'deck.json'),
		)
		const relativeExports = exports.map((item) => ({
			frameId: item.frameId,
			imagePath: path.relative(host.workspaceDir, item.imagePath),
		}))
		const brief = formatBrief(deck, relativeExports, deckPath)

		await host.appendPrompt(brief)
		host.notify({
			variant: 'success',
			title: 'opendraw drafted',
			message: `${deck.frames.length} frame(s) added to the chat prompt.`,
		})
		host.close()

		return { ok: true as const }
	})
