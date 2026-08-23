import type { AutosaveStatus } from '@/hooks/use-autosave'
import type { SubmitStatus } from '@/hooks/use-submit-deck'

type SaveStatusProps = { status: AutosaveStatus; submitStatus: SubmitStatus }

const AUTOSAVE_LABEL: Record<AutosaveStatus, string> = {
	saved: 'Saved',
	unsaved: 'Unsaved',
	saving: 'Saving',
	error: 'Save failed',
}

const SUBMIT_LABEL: Record<Exclude<SubmitStatus, 'idle'>, string> = {
	exporting: 'Exporting',
	submitted: 'Drafted in OpenCode',
	error: 'Submit failed',
}

export const SaveStatus = ({ status, submitStatus }: SaveStatusProps) => {
	const label =
		submitStatus === 'idle'
			? AUTOSAVE_LABEL[status]
			: SUBMIT_LABEL[submitStatus]
	return <span className='font-mono text-typography-500 text-xs'>{label}</span>
}
