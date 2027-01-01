'use client'

import { motion } from 'framer-motion'

import { useDesk } from '@/features/demo/store'

import {
	type Stage,
	type Summary,
	available,
	products,
	requestNumber,
	stages,
	summarize,
	transition
} from '@/entities/request/model'

import { InvoiceCard } from './invoice-card'
import { SummaryBar } from './summary-bar'
import { Timeline } from './timeline'

import styles from './overview.module.scss'

function description(stage: Stage, summary: Summary) {
	if (stage === 0)
		return 'Мы получили заявку и скоро начнём подбор товаров. От вас пока ничего не требуется.'

	if (stage === 2)
		return 'Предложение по девяти позициям согласовано. По последней позиции продолжаем подбор.'

	if (stage === 3)
		return 'Оформляем закупку девяти согласованных товаров. По десятой позиции подбор продолжается.'

	if (summary.count === available)
		return 'Подбираем товар для последней позиции. Итоговая сумма может измениться.'

	return 'Уточняем цены и сроки отгрузки у поставщиков. Сумма обновляется по мере подбора.'
}

export const Overview = () => {
	const { stage, count, elapsed } = useDesk()

	const summary = summarize(products(count))
	const progress = transition(stage, elapsed, count)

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

			<p className={styles.description}>{description(stage, summary)}</p>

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
