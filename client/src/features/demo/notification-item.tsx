import * as Menu from '@radix-ui/react-dropdown-menu'
import { ArrowUpRight } from 'lucide-react'

import { events } from '@/entities/request/model'

import { eventIcons } from './event-icons'
import { type Notice, useDesk } from './store'

import styles from './control.module.scss'

type NotificationItemProps = {
	notice: Notice
}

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
