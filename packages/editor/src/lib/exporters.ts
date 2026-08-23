import type { FrameEntity } from '@/lib/schemas'

export type FrameExportFile = { frameId: string; png: string; svg: string }

const EMPTY_PNG_BASE64 =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
const EMPTY_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>'

const blobToBase64 = async (blob: Blob): Promise<string> => {
	const buffer = await blob.arrayBuffer()
	let binary = ''
	for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte)
	return btoa(binary)
}

// Excalidraw's bounding-box export breaks on an empty scene; return a 1x1 transparent image instead.
export const exportFrameImage = async (
	frame: FrameEntity,
): Promise<FrameExportFile> => {
	if (frame.scene.elements.length === 0)
		return { frameId: frame.id, png: EMPTY_PNG_BASE64, svg: EMPTY_SVG }

	const { exportToBlob, exportToSvg } = await import('@excalidraw/excalidraw')
	const { elements, appState, files } = frame.scene
	const blob = await exportToBlob({
		elements: elements as never,
		appState: appState as never,
		files: files as never,
		mimeType: 'image/png',
	})
	const svg = await exportToSvg({
		elements: elements as never,
		appState: appState as never,
		files: files as never,
	})

	return {
		frameId: frame.id,
		png: await blobToBase64(blob),
		svg: new XMLSerializer().serializeToString(svg),
	}
}

export const exportFrameImages = async (
	frames: FrameEntity[],
): Promise<FrameExportFile[]> => Promise.all(frames.map(exportFrameImage))
