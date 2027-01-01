'use client'

import { MotionConfig } from 'framer-motion'
import { type ReactNode, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'

import { type EventId, events } from '@/entities/request/model'

import { connectScenario } from './engine'
import { eventIcons } from './event-icons'
import { Playback } from './playback'

import styles from './control.module.scss'

type DemoProviderProps = { children: ReactNode }

const announceEvent = (id: EventId) => {
	const Icon = eventIcons[id]
	const [title] = events[id]

	toast(title, {
		id,
		icon: <Icon size={20} color='var(--primary)' />,
		duration: 2800
	})
}

export const DemoProvider = (props: DemoProviderProps) => {
	const { children } = props

	useEffect(() => connectScenario(announceEvent), [])

	return (
		<MotionConfig reducedMotion='user'>
			<Playback />
			{children}
			<Toaster
				position='bottom-right'
				toastOptions={{ className: styles.toast }}
			/>
		</MotionConfig>
	)
}
