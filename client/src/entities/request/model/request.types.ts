import type { summarize } from '../lib/summary'

import type { events } from './events'
import type { items } from './request'

export type Product = (typeof items)[number]

export type Filter = 'all' | 'matched' | 'pending'

export type Summary = ReturnType<typeof summarize>

export type Stage = 0 | 1 | 2 | 3

export type EventId = keyof typeof events
