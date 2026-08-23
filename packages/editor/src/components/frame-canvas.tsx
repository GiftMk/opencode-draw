import type {
	ExcalidrawImperativeAPI,
	ExcalidrawProps,
} from '@excalidraw/excalidraw/types'
import { lazy, type MutableRefObject, Suspense, useRef } from 'react'
import { useSystemTheme } from '@/hooks/use-system-theme'
import { hasSceneChanged, persistScene } from '@/lib/scene'
import type { FrameEntity, SceneEntity } from '@/lib/schemas'

const Excalidraw = lazy(async () => {
	const excalidraw = await import('@excalidraw/excalidraw')
	return { default: excalidraw.Excalidraw }
})

type ExcalidrawOnChange = NonNullable<ExcalidrawProps['onChange']>

type FrameCanvasProps = {
	frame: FrameEntity
	apiRef: MutableRefObject<ExcalidrawImperativeAPI | null>
	onSceneChange: (frameId: string, scene: SceneEntity) => void
}

export const FrameCanvas = ({
	frame,
	apiRef,
	onSceneChange,
}: FrameCanvasProps) => {
	const theme = useSystemTheme()
	const lastScene = useRef(frame.scene)

	const handleApi = (api: ExcalidrawImperativeAPI) => {
		apiRef.current = api
	}

	const handleChange: ExcalidrawOnChange = (elements, appState, files) => {
		const scene = persistScene({ elements, appState, files } as never)
		if (!hasSceneChanged(lastScene.current, scene)) return
		lastScene.current = scene
		onSceneChange(frame.id, scene)
	}

	return (
		<div className='h-full min-h-0 bg-surface-200 [&_.excalidraw]:h-full'>
			<Suspense fallback={null}>
				<Excalidraw
					initialData={frame.scene as never}
					excalidrawAPI={handleApi}
					onChange={handleChange}
					theme={theme}
				/>
			</Suspense>
		</div>
	)
}
