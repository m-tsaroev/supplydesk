import { type EventId, type Stage, available } from '@/entities/request'

export function history(stage: Stage, count: number, paid: boolean) {
	const ids: EventId[] = ['received']

	if (stage >= 1) ids.push('matching')
	if (count === available) ids.push('matched', 'invoice')
	if (stage >= 2) ids.push('agreed')
	if (stage === 3) ids.push('purchasing')
	if (paid) ids.push('paid')

	return ids.reverse()
}
