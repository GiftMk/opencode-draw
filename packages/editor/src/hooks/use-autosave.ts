import { useEffect, useRef, useState } from 'react'
import type { DeckEntity } from '@/lib/schemas'
import { saveDeckFn } from '@/server/deck.functions'

const AUTOSAVE_DELAY_MS = 500

export type AutosaveStatus = 'saved' | 'unsaved' | 'saving' | 'error'

export const useAutosaveDeck = (initialDeck: DeckEntity) => {
	const [deck, setDeck] = useState(initialDeck)
	const [status, setStatus] = useState<AutosaveStatus>('saved')
	const deckRef = useRef(initialDeck)
	const revision = useRef(0)
	const timer = useRef<number>(undefined)

	// Guards against a save that resolves after a newer edit clobbering the dirty deck.
	const flush = async () => {
		const revisionAtSave = revision.current
		const deckAtSave = deckRef.current
		setStatus('saving')
		try {
			const saved = await saveDeckFn({ data: deckAtSave })
			if (revisionAtSave === revision.current) {
				deckRef.current = saved
				setDeck(saved)
				setStatus('saved')
			}
			return saved
		} catch {
			setStatus('error')
			return deckAtSave
		}
	}

	const mutate = (next: DeckEntity) => {
		deckRef.current = next
		revision.current += 1
		setDeck(next)
		setStatus('unsaved')
		window.clearTimeout(timer.current)
		timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS)
	}

	useEffect(() => () => window.clearTimeout(timer.current), [])

	return { deck, status, mutate, flush, getLatestDeck: () => deckRef.current }
}
