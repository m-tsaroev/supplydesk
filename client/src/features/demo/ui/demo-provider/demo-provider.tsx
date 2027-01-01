'use client'

import { MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'

import { type EventId, events } from '@/entities/request'

import { eventIcons } from '../../config/event-icons'
import { connectScenario } from '../../lib/engine'
import { Playback } from '../playback/playback'

import type { DemoProviderProps } from './demo-provider.types'

import styles from './demo-provider.module.scss'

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
