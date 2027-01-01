import { motion } from 'framer-motion'
import { ChartPie, PackageCheck, Wallet } from 'lucide-react'

import { type Summary, money } from '@/entities/request/model'

import styles from './overview.module.scss'

type SummaryBarProps = {
	summary: Summary
}

export const SummaryBar = (props: SummaryBarProps) => {
	const { summary } = props

	const { count, length, percent, total } = summary

	return (
		<div className={styles.summary} aria-live='polite'>
			<div>
				<i>
					<PackageCheck />
				</i>
				<div>
					Подобрано позиций
					<strong>
						<motion.b
							key={count}
							initial={{ opacity: 0.55 }}
							animate={{ opacity: 1 }}
						>
							{count}
						</motion.b>{' '}
						из {length}
					</strong>
				</div>
			</div>
			<div>
				<i>
					<ChartPie />
				</i>
				<div>
					Прогресс подбора
					<strong>
						{percent}%
						<span>
							<motion.span initial={false} animate={{ width: percent + '%' }} />
						</span>
					</strong>
				</div>
			</div>
			<div>
				<i>
					<Wallet />
				</i>
				<div>
					Предварительная сумма
					<strong>
						<motion.b
							key={total}
							initial={{ opacity: 0.6 }}
							animate={{ opacity: 1 }}
						>
							{count ? money(total) : '—'}
						</motion.b>
					</strong>
				</div>
			</div>
		</div>
	)
}
