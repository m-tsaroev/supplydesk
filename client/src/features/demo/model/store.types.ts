import type { EventId, Stage } from '@/entities/request'

export type Notice = { id: EventId; read: boolean; time: string }

type RequestState = { count: number; paid: boolean }

type DemoState = { stage: Stage; elapsed: number | null; running: boolean }

type Notifications = { notices: Notice[] }

export type State = RequestState & DemoState & Notifications

export type Actions = {
	select: (stage: Stage) => void
	reset: () => void
	start: () => void
	stop: () => void
	tick: (elapsed: number) => void
	togglePaid: () => void
	read: (id?: EventId) => void
}

export type Store = State & Actions

export type StatePatch = Partial<DemoState & RequestState>
