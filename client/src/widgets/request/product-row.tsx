import { motion } from 'framer-motion'
import { CircleCheck, Clock3, Truck } from 'lucide-react'

import { type Product, money } from '@/entities/request/model'

import { columns } from './columns'

import styles from './products.module.scss'

type ProductRowProps = {
	item: Product
}

export const ProductRow = (props: ProductRowProps) => {
	const { item } = props

	const matched = item.status === 'matched'
	const eta = item.shippingEta?.replace(/(\d)-(\d)/, '$1–$2').split(' после ')

	return (
		<tr>
			<td>{item.id}</td>
			<td>{item.clientName}</td>

			<td data-label={columns[2]}>
				{matched ? (
					<motion.div
						initial={{ opacity: 0.68, y: 2 }}
						animate={{ opacity: 1, y: 0 }}
					>
						{item.supplierName}
						<small>Арт. {item.supplierSku}</small>
					</motion.div>
				) : (
					<span className={styles.pending}>Ожидает подбора</span>
				)}
			</td>
			<td data-label='Количество'>
				{item.quantity} {item.unit}
			</td>
			<td data-label={columns[4]}>{money(item.unitPriceKopecks)}</td>
			<td data-label={columns[5]}>
				<motion.strong
					key={item.lineTotalKopecks}
					initial={{ opacity: 0.6 }}
					animate={{ opacity: 1 }}
				>
					{money(item.lineTotalKopecks)}
				</motion.strong>
			</td>

			<td data-label={columns[6]}>
				{eta ? (
					<div className={styles.eta}>
						<Truck size={16} />
						<div>
							{eta[0]}
							{eta[1] && <small>после {eta[1]}</small>}
						</div>
					</div>
				) : (
					'—'
				)}
			</td>

			<td>
				<span className={styles.status} data-matched={matched}>
					{matched ? <CircleCheck size={15} /> : <Clock3 size={15} />}
					{matched ? 'Подобрано' : 'Ожидает подбора'}
				</span>
			</td>
		</tr>
	)
}
