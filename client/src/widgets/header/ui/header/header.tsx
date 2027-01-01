import { payer } from '@/entities/request'

import type { HeaderProps } from './header.types'

import styles from './header.module.scss'

export const Header = (props: HeaderProps) => {
	const { children } = props

	return (
		<header className={styles.header}>
			<div className={'shell ' + styles.row}>
				<div className={styles.brand}>
					<svg width='35' height='36' viewBox='0 0 36 36' aria-hidden='true'>
						<path
							fill='currentColor'
							d='M18 1 36 10 18 19 0 10zM0 14l18 9 18-9v7l-18 9L0 21z'
						/>
						<path fill='currentColor' d='m0 25 18 9 18-9-18 11z' />
					</svg>
					SupplyDesk
				</div>
				<span className={styles.label}>Кабинет покупателя</span>

				<div className={styles.actions}>{children}</div>
				<div className={styles.company}>
					<span aria-hidden>УП</span>
					<strong>{payer.name}</strong>
				</div>
			</div>
		</header>
	)
}
