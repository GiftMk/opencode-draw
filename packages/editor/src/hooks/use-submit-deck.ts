import { useState } from 'react'
import { exportFrameImages } from '@/lib/exporters'
import type { DeckEntity } from '@/lib/schemas'
import { submitDeckFn } from '@/server/deck.functions'

export type SubmitStatus = 'idle' | 'exporting' | 'submitted' | 'error'

export const useSubmitDeck = (flush: () => Promise<DeckEntity>) => {
	const [status, setStatus] = useState<SubmitStatus>('idle')

	const handleSubmit = async () => {
		setStatus('exporting')
		try {
			const deck = await flush()
			const exports = await exportFrameImages(deck.frames)
			await submitDeckFn({ data: { deck, exports } })
			setStatus('submitted')
		} catch {
			setStatus('error')
		}
	}

	return { status, handleSubmit }
}
