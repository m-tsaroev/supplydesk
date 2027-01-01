import { type EventId, type Stage, available } from '@/entities/request'

import type { Notice, State } from './store.types'

export function history(stage: Stage, count: number, paid: boolean) {
	const ids: EventId[] = ['received']

	if (stage >= 1) ids.push('matching')
	if (count === available) ids.push('matched', 'invoice')
	if (stage >= 2) ids.push('agreed')
	if (stage === 3) ids.push('purchasing')
	if (paid) ids.push('paid')

	return ids.reverse()
}

export function reconcileNotices(state: State, restart: boolean): Notice[] {
	const { stage, count, paid } = state
	const notices = restart ? [] : state.notices

	const time = new Date().toLocaleTimeString('ru-RU', {
		hour: '2-digit',
		minute: '2-digit'
	})

	const active = history(stage, count, paid)
	const added = active.filter(id => !notices.some(notice => notice.id === id))
	const kept = notices.filter(n => active.includes(n.id)).map(n => n.id)

	return [...added, ...kept].map(
		id => notices.find(notice => notice.id === id) ?? { id, time, read: false }
	)
}
