import { available } from '@/entities/request'

import { history } from './notifications'
import type { State } from './store.types'

export const original: State = {
	stage: 1,
	count: available,
	paid: false,
	elapsed: null,
	running: false,
	notices: history(1, available, false).map((id, i) => ({
		id,
		read: i >= 2,
		time: ['12:40', '12:39', '10:30', '09:15'][i]
	}))
}
