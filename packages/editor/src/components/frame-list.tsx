import { FrameListItem } from '@/components/frame-list-item'
import type { FrameEntity } from '@/lib/schemas'

type FrameListProps = {
	frames: FrameEntity[]
	selectedFrameId: string
	onSelect: (frameId: string) => void
	onAddFrame: () => void
}

export const FrameList = ({
	frames,
	selectedFrameId,
	onSelect,
	onAddFrame,
}: FrameListProps) => (
	<aside className='overflow-auto border-border border-r bg-surface-50 p-3'>
		<div className='flex items-center justify-between px-1 pt-1 pb-3 font-mono text-typography-500 text-xs tracking-wide'>
			<span>Frames</span>
			<button
				type='button'
				title='Add frame'
				onClick={onAddFrame}
				className='px-0.5 text-lg text-primary-500 leading-none'
			>
				+
			</button>
		</div>
		{frames.map((frame, index) => (
			<FrameListItem
				key={frame.id}
				index={index}
				title={frame.title}
				active={frame.id === selectedFrameId}
				onSelect={() => onSelect(frame.id)}
			/>
		))}
	</aside>
)
