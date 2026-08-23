import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { FrameCanvas } from '@/components/frame-canvas'
import { FrameList } from '@/components/frame-list'
import { FrameMeta } from '@/components/frame-meta'
import { SaveStatus } from '@/components/save-status'
import { Topbar } from '@/components/topbar'
import { useAutosaveDeck } from '@/hooks/use-autosave'
import { deckQueryOptions } from '@/hooks/use-deck'
import { useFrameActions } from '@/hooks/use-frame-actions'
import { useSubmitDeck } from '@/hooks/use-submit-deck'
import { firstFrame, setFrameScene } from '@/lib/deck'
import { persistScene } from '@/lib/scene'
import type { FrameEntity, SceneEntity } from '@/lib/schemas'

export const Route = createFileRoute('/')({
	ssr: false,
	component: EditorRoute,
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(deckQueryOptions),
})

function EditorRoute() {
	const { data: initialDeck } = useSuspenseQuery(deckQueryOptions)
	const { deck, status, mutate, flush, getLatestDeck } =
		useAutosaveDeck(initialDeck)
	const [selectedFrameId, setSelectedFrameId] = useState(
		firstFrame(initialDeck).id,
	)
	const excalidrawApiRef = useRef<ExcalidrawImperativeAPI | null>(null)

	const {
		handleAddFrame,
		handleRemoveFrame,
		handleDuplicateFrame,
		handleUpdateFrame,
	} = useFrameActions(deck, mutate)
	const { status: submitStatus, handleSubmit } = useSubmitDeck(flush)

	const frame =
		deck.frames.find((item) => item.id === selectedFrameId) ?? firstFrame(deck)

	const handleSceneChange = (frameId: string, scene: SceneEntity) =>
		mutate(setFrameScene(getLatestDeck(), frameId, scene))

	const handleAdd = () => {
		const nextFrameId = handleAddFrame()
		if (nextFrameId) setSelectedFrameId(nextFrameId)
	}

	const handleRemove = () => {
		const fallbackFrameId = handleRemoveFrame(selectedFrameId)
		if (fallbackFrameId) setSelectedFrameId(fallbackFrameId)
	}

	const handleDuplicate = () => {
		const copyFrameId = handleDuplicateFrame(selectedFrameId)
		if (copyFrameId) setSelectedFrameId(copyFrameId)
	}

	const handleUpdate = (
		changes: Partial<Pick<FrameEntity, 'title' | 'description'>>,
	) => handleUpdateFrame(selectedFrameId, changes)

	// Reads the live canvas API rather than relying solely on the last committed onSceneChange.
	const handleSubmitClick = async () => {
		const api = excalidrawApiRef.current
		if (api) {
			const live = persistScene({
				elements: api.getSceneElements(),
				appState: api.getAppState(),
				files: api.getFiles(),
			})
			mutate(setFrameScene(getLatestDeck(), selectedFrameId, live))
		}
		await handleSubmit()
	}

	return (
		<main className='grid h-full grid-rows-[auto_1fr] bg-surface-100'>
			<Topbar
				status={<SaveStatus status={status} submitStatus={submitStatus} />}
				onSubmit={() => void handleSubmitClick()}
				submitDisabled={submitStatus === 'exporting'}
			/>
			<section className='grid min-h-0 grid-cols-[240px_minmax(0,1fr)]'>
				<FrameList
					frames={deck.frames}
					selectedFrameId={frame.id}
					onSelect={setSelectedFrameId}
					onAddFrame={handleAdd}
				/>
				<section className='grid min-h-0 min-w-0 grid-rows-[auto_1fr]'>
					<FrameMeta
						frame={frame}
						frameCount={deck.frames.length}
						onUpdate={handleUpdate}
						onDuplicate={handleDuplicate}
						onRemove={handleRemove}
					/>
					<FrameCanvas
						key={frame.id}
						frame={frame}
						apiRef={excalidrawApiRef}
						onSceneChange={handleSceneChange}
					/>
				</section>
			</section>
		</main>
	)
}
