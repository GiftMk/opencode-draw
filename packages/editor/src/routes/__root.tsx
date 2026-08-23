import { type QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from '@tanstack/react-router'
import { useEffect } from 'react'
import { useSystemTheme } from '@/hooks/use-system-theme'
import appCss from '@/index.css?url'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		head: () => ({
			meta: [
				{ charSet: 'utf-8' },
				{ name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
				{ title: 'Draw' },
			],
			links: [{ rel: 'stylesheet', href: appCss }],
		}),
		shellComponent: RootDocument,
	},
)

function RootDocument({ children }: { children: React.ReactNode }) {
	const { queryClient } = Route.useRouteContext()
	const theme = useSystemTheme()

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark')
	}, [theme])

	return (
		<html lang='en'>
			<head>
				<HeadContent />
			</head>
			<body>
				<QueryClientProvider client={queryClient}>
					{children}
				</QueryClientProvider>
				<Scripts />
			</body>
		</html>
	)
}
