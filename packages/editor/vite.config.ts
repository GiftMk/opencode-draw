import path from 'node:path'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

export default defineConfig({
	plugins: [
		tailwindcss(),
		tanstackStart({ srcDirectory: 'src' }),
		react(),
		babel({ presets: [reactCompilerPreset()] }),
		// Excalidraw touches `window` at module scope, which crashes the server if the SSR build inlines it.
		nitro({ rollupConfig: { external: ['@excalidraw/excalidraw'] } }),
	],
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
			'#': path.resolve(import.meta.dirname, './test'),
		},
	},
})
