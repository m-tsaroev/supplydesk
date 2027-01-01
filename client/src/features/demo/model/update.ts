import { available } from '@/entities/request'

import { reconcileNotices } from './notifications'
import type { State, StatePatch } from './store.types'

export function update(state: State, patch: StatePatch, restart = false) {
	const next = { ...state, ...patch }

	if (next.count !== available) next.paid = false

	next.notices = reconcileNotices(next, restart)

	return next
}
