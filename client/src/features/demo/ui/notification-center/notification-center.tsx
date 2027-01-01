'use client'

import * as Menu from '@radix-ui/react-dropdown-menu'
import { Bell, CheckCheck } from 'lucide-react'

import { Button } from '@/shared/ui/button'

import { useDesk } from '../../model/store'
import { MenuPanel } from '../menu-panel/menu-panel'
import { NotificationItem } from '../notification-item/notification-item'

import panelStyles from '../menu-panel/menu-panel.module.scss'
import styles from './notification-center.module.scss'

export const NotificationCenter = () => {
	const notices = useDesk(state => state.notices)
	const read = useDesk(state => state.read)

	const unread = notices.filter(notice => !notice.read).length

	const handleReadAll = (event: Event) => {
		event.preventDefault()
		read()
	}

	return (
		<Menu.Root>
			<Menu.Trigger asChild>
				<Button
					variant='ghost'
					size='icon'
					className={styles.bell}
					title='Уведомления'
					aria-label={'Уведомления, непрочитанных: ' + unread}
				>
					<Bell size={21} />
					{unread > 0 && <span>{unread}</span>}
				</Button>
			</Menu.Trigger>

			<MenuPanel label='Уведомления'>
				<Menu.Label className={panelStyles.heading}>Уведомления</Menu.Label>
				{notices.length === 0 && (
					<p className={panelStyles.help}>Уведомлений пока нет</p>
				)}
				{notices.length > 0 && (
					<Menu.Item
						disabled={!unread}
						className={styles.read}
						onSelect={handleReadAll}
					>
						<CheckCheck size={16} />
						Прочитать все
					</Menu.Item>
				)}

				{notices.map(notice => (
					<NotificationItem key={notice.id} notice={notice} />
				))}
			</MenuPanel>
		</Menu.Root>
	)
}
