import { queryOptions, useQuery } from '@tanstack/react-query'
import { getDeckFn } from '@/server/deck.functions'

export const deckQueryOptions = queryOptions({
	queryKey: ['deck'],
	queryFn: () => getDeckFn(),
})

export const useDeck = () => {
	const { data } = useQuery(deckQueryOptions)
	return data
}
