import type { ChangeEvent } from 'react'
import type { FrameEntity } from '@/lib/schemas'

type FrameMetaProps = {
	frame: FrameEntity
	frameCount: number
	onUpdate: (
		changes: Partial<Pick<FrameEntity, 'title' | 'description'>>,
	) => void
	onDuplicate: () => void
	onRemove: () => void
}

export const FrameMeta = ({
	frame,
	frameCount,
	onUpdate,
	onDuplicate,
	onRemove,
}: FrameMetaProps) => {
	const handleTitleChange = (event: ChangeEvent<HTMLInputElement>) =>
		onUpdate({ title: event.target.value })
	const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) =>
		onUpdate({ description: event.target.value })

	return (
		<div className='grid grid-cols-[minmax(180px,0.8fr)_minmax(240px,1.2fr)_auto] items-end gap-3.5 border-border border-b bg-surface-50 px-[18px] py-3.5'>
			<div className='grid gap-1'>
				<label
					htmlFor='title'
					className='font-mono text-typography-500 text-xs tracking-wide'
				>
					Title
				</label>
				<input
					id='title'
					value={frame.title}
					onChange={handleTitleChange}
					className='w-full border-0 border-border border-b bg-transparent px-0 pt-1 pb-[7px] text-sm outline-none focus:border-primary-500'
				/>
			</div>
			<div className='grid gap-1'>
				<label
					htmlFor='description'
					className='font-mono text-typography-500 text-xs tracking-wide'
				>
					Description
				</label>
				<textarea
					id='description'
					rows={1}
					value={frame.description}
					placeholder='What does this frame communicate?'
					onChange={handleDescriptionChange}
					className='w-full resize-none border-0 border-border border-b bg-transparent px-0 pt-1 pb-[7px] text-sm outline-none focus:border-primary-500'
				/>
			</div>
			<div className='flex gap-2 pb-px'>
				<button
					type='button'
					onClick={onDuplicate}
					className='rounded border border-border px-3 py-2 text-sm hover:bg-surface-200'
				>
					Duplicate
				</button>
				<button
					type='button'
					disabled={frameCount === 1}
					onClick={onRemove}
					className='rounded border border-border px-3 py-2 text-sm hover:bg-surface-200 disabled:opacity-50'
				>
					Remove
				</button>
			</div>
		</div>
	)
}
