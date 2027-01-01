import { motion } from 'framer-motion'
import {
	Check,
	ClipboardCheck,
	Clock3,
	Handshake,
	Info,
	PackageSearch,
	Truck
} from 'lucide-react'
import { useState } from 'react'

import { type Stage, durations, stages } from '@/entities/request/model'

import styles from './overview.module.scss'

const icons = [ClipboardCheck, PackageSearch, Handshake, Truck]

const explanations = [
	'Заявка зарегистрирована. Проверяем наименования и количество товаров.',
	'Сравниваем товары разных поставщиков, уточняем цены и сроки отгрузки.',
	'Согласование касается только подобранных позиций. Остальные товары ждут подбора.',
	'Передаём согласованные позиции поставщику и оформляем закупку. Сроки отгрузки указаны в таблице.'
]

type TimelineProps = {
	stage: Stage
	progress: number
}

export const Timeline = (props: TimelineProps) => {
	const { stage, progress } = props

	const [detail, setDetail] = useState<number | null>(null)

	return (
		<section className={styles.timeline} aria-label='Ход обработки'>
			<div className={styles.heading}>
				<h2>Ход обработки</h2>
				<span>
					<Clock3 size={15} />
					Сроки для примера
				</span>
			</div>

			<ol>
				{stages.map((label, i) => {
					const completed = i < stage
					const current = i === stage

					const Icon = completed ? Check : icons[i]
					const ratio = completed ? 1 : current ? progress : 0

					return (
						<li
							key={label}
							aria-current={current ? 'step' : undefined}
							data-state={completed ? 'done' : current ? 'active' : 'next'}
						>
							<button
								type='button'
								className={styles.step}
								aria-expanded={detail === i}
								onClick={() => setDetail(detail === i ? null : i)}
							>
								<span className={styles.point}>
									<Icon size={22} strokeWidth={2} />
								</span>
								<strong>{label}</strong>
							</button>

							{i < durations.length && (
								<div className={styles.link}>
									<span>{durations[i]}</span>
									<div>
										<motion.i
											initial={false}
											animate={{
												'--ratio': ratio
											}}
											transition={{ duration: 0.45 }}
										/>
									</div>
								</div>
							)}
						</li>
					)
				})}
			</ol>

			{detail !== null && (
				<div className={styles.detail} role='status'>
					<Info size={16} />
					<div>
						<b>
							{detail < stage
								? 'Этап пройден'
								: detail === stage
									? 'Текущий этап'
									: 'Предстоящий этап'}
							.{' '}
						</b>
						{explanations[detail]}
					</div>
				</div>
			)}
		</section>
	)
}
