import { spawn } from 'node:child_process'

const resolveOpenCommand = (): { command: string; args: string[] } => {
	if (process.platform === 'darwin') return { command: 'open', args: [] }
	if (process.platform === 'win32')
		return { command: 'cmd', args: ['/c', 'start', ''] }
	return { command: 'xdg-open', args: [] }
}

export const openBrowser = (url: string) => {
	const { command, args } = resolveOpenCommand()
	spawn(command, [...args, url], { stdio: 'ignore', detached: true }).unref()
}
