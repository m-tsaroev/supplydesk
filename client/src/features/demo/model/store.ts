import { create } from 'zustand'

import { available } from '@/entities/request'

import { original } from './initial-state'
import { duration, scenario } from './scenario'
import type { Store } from './store.types'
import { update } from './update'

export const useDesk = create<Store>(set => ({
	...original,

	select: stage =>
		set(s =>
			update(s, {
				stage,
				count: stage === 0 ? 0 : available,
				elapsed: null,
				running: false
			})
		),

	reset: () => set(original),

	start: () =>
		set(s =>
			s.running
				? s
				: update(
						s,
						{ ...scenario(0), running: true, elapsed: 0, paid: false },
						true
					)
		),

	stop: () => set({ running: false }),

	tick: elapsed =>
		set(s => {
			if (!s.running || elapsed <= (s.elapsed ?? 0)) return s

			const time = Math.min(duration, elapsed)

			return update(s, {
				...scenario(time),
				elapsed: time,
				running: time < duration
			})
		}),

	togglePaid: () =>
		set(s => (s.count === available ? update(s, { paid: !s.paid }) : s)),

	read: id =>
		set(s => ({
			notices: s.notices.map(n =>
				!id || id === n.id ? { ...n, read: true } : n
			)
		}))
}))
