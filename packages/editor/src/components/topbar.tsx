import type { ReactNode } from 'react'

type TopbarProps = {
	status: ReactNode
	onSubmit: () => void
	submitDisabled: boolean
}

export const Topbar = ({ status, onSubmit, submitDisabled }: TopbarProps) => (
	<header className='flex min-h-[58px] items-center justify-between border-border border-b bg-surface-50 px-[18px] py-2.5'>
		<h1 className='m-0 font-semibold text-base tracking-[-0.03em]'>opendraw</h1>
		<div className='flex items-center gap-2.5'>
			{status}
			<button
				type='button'
				className='rounded border border-primary-500 bg-primary-500 px-3 py-2 text-sm text-white hover:bg-primary-700 disabled:opacity-50'
				disabled={submitDisabled}
				onClick={onSubmit}
			>
				Submit to chat
			</button>
		</div>
	</header>
)
