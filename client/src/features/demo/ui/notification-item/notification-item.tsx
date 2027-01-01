import * as Menu from '@radix-ui/react-dropdown-menu'
import { ArrowUpRight } from 'lucide-react'

import { events } from '@/entities/request'

import { eventIcons } from '../../config/event-icons'
import { useDesk } from '../../model/store'

import type { NotificationItemProps } from './notification-item.types'

import styles from './notification-item.module.scss'

export const NotificationItem = (props: NotificationItemProps) => {
	const { notice } = props
	const read = useDesk(state => state.read)

	const [title, description, target] = events[notice.id]
	const Icon = eventIcons[notice.id]

	const handleSelect = () => {
		read(notice.id)
		requestAnimationFrame(() =>
			document.getElementById(target)?.scrollIntoView({ block: 'start' })
		)
	}

	return (
		<Menu.Item
			className={styles.notice}
			data-unread={!notice.read}
			onSelect={handleSelect}
		>
			<Icon size={18} />

			<div>
				<strong>{title}</strong>
				<p>{description}</p>
				<small>
					{notice.time} · {notice.read ? 'Прочитано' : 'Не прочитано'}
				</small>
			</div>
			<ArrowUpRight size={15} />
		</Menu.Item>
	)
}
