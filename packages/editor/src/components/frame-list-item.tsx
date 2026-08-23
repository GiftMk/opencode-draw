import { cn } from '@/lib/utils'

type FrameListItemProps = {
	index: number
	title: string
	active: boolean
	onSelect: () => void
}

export const FrameListItem = ({
	index,
	title,
	active,
	onSelect,
}: FrameListItemProps) => (
	<button
		type='button'
		onClick={onSelect}
		className={cn(
			'mb-[5px] grid w-full grid-cols-[30px_1fr] items-center gap-2 rounded border border-transparent px-2 py-[9px] text-left',
			{
				'border-primary-500 bg-primary-50': active,
				'hover:bg-surface-100': !active,
			},
		)}
	>
		<span className='font-mono text-typography-500 text-xs'>
			{String(index + 1).padStart(2, '0')}
		</span>
		<span className='overflow-hidden text-ellipsis whitespace-nowrap text-sm'>
			{title}
		</span>
	</button>
)
