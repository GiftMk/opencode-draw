import { z } from 'zod'

// TanStack Start server functions require a provably serializable return type, which `unknown` fails.
type JsonValue =
	| string
	| number
	| boolean
	| null
	| JsonValue[]
	| { [key: string]: JsonValue }

const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
	z.union([
		z.string(),
		z.number(),
		z.boolean(),
		z.null(),
		z.array(jsonValueSchema),
		z.record(z.string(), jsonValueSchema),
	]),
)

export const sceneAppStateSchema = z.object({
	viewBackgroundColor: z.string().optional(),
	gridSize: z.number().nullable().optional(),
	theme: z.enum(['light', 'dark']).optional(),
})

export const sceneSchema = z.object({
	elements: z.array(z.record(z.string(), jsonValueSchema)),
	appState: sceneAppStateSchema,
	files: z.record(z.string(), jsonValueSchema),
})

export type SceneEntity = z.infer<typeof sceneSchema>

export const frameSchema = z.object({
	id: z.uuid(),
	title: z.string(),
	description: z.string(),
	scene: sceneSchema,
})

export type FrameEntity = z.infer<typeof frameSchema>

export const deckSchema = z.object({
	id: z.uuid(),
	createdAt: z.iso.datetime(),
	updatedAt: z.iso.datetime(),
	frames: z.array(frameSchema).min(1),
})

export type DeckEntity = z.infer<typeof deckSchema>
