import { useEffect, useState } from 'react'

const DARK_QUERY = '(prefers-color-scheme: dark)'

const readSystemTheme = (): 'light' | 'dark' => {
	if (typeof window === 'undefined') return 'light'
	return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export const useSystemTheme = (): 'light' | 'dark' => {
	const [theme, setTheme] = useState(readSystemTheme)

	useEffect(() => {
		const media = window.matchMedia(DARK_QUERY)
		const handleChange = () => setTheme(media.matches ? 'dark' : 'light')
		media.addEventListener('change', handleChange)
		return () => media.removeEventListener('change', handleChange)
	}, [])

	return theme
}
