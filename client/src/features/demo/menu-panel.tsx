import * as Menu from '@radix-ui/react-dropdown-menu'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

import styles from './control.module.scss'

type MenuPanelProps = {
	children: ReactNode
	label: string
}

export const MenuPanel = (props: MenuPanelProps) => {
	const { children, label } = props

	return (
		<Menu.Portal>
			<Menu.Content
				aria-label={label}
				align='end'
				sideOffset={14}
				collisionPadding={12}
				className={styles.menu}
				asChild
			>
				<motion.div
					initial={{ opacity: 0, y: -4 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.15 }}
				>
					{children}
				</motion.div>
			</Menu.Content>
		</Menu.Portal>
	)
}
