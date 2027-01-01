'use client'

import { motion } from 'framer-motion'

import { requestNumber, stages } from '@/entities/request'

import { useOverview } from '../../lib/use-overview'
import { InvoiceCard } from '../invoice-card/invoice-card'
import { SummaryBar } from '../summary-bar/summary-bar'
import { Timeline } from '../timeline/timeline'

import styles from './overview.module.scss'

export const Overview = () => {
	const { stage, summary, progress, message } = useOverview()

	return (
		<section id='request'>
			<div className={styles.title}>
				<h1>Заявка № {requestNumber}</h1>
				<motion.span
					key={stage}
					initial={{ opacity: 0.7 }}
					animate={{ opacity: 1 }}
				>
					{stages[stage]}
				</motion.span>
			</div>

			<p className={styles.description}>{message}</p>

			<div className={styles.grid}>
				<div className={'panel ' + styles.process}>
					<Timeline stage={stage} progress={progress} />

					<SummaryBar summary={summary} />
				</div>

				<InvoiceCard summary={summary} />
			</div>
		</section>
	)
}
