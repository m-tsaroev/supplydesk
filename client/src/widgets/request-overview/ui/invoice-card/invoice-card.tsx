import { Download, FileClock, Info } from 'lucide-react'

import { useDesk } from '@/features/demo'

import { available, invoice, money } from '@/entities/request'

import { Button } from '@/shared/ui/button'

import type { InvoiceCardProps } from './invoice-card.types'

import styles from './invoice-card.module.scss'

export const InvoiceCard = (props: InvoiceCardProps) => {
	const { summary } = props

	const paid = useDesk(state => state.paid)

	const ready = summary.count === available
	const paymentStatus = paid ? 'Оплачен' : 'Не оплачен'

	return (
		<aside id='invoice' className={'panel ' + styles.invoice}>
			<div className={styles.heading}>
				<h2>Счёт на оплату</h2>
				<span data-paid={paid}>{ready ? paymentStatus : 'Готовится'}</span>
			</div>

			<div className={styles.paper}>
				{ready ? (
					<>
						<p>№ {invoice.number}</p>
						<strong>{money(summary.total)}</strong>
						<small>
							За {summary.count} позиций из {summary.length}
						</small>
					</>
				) : (
					<>
						<FileClock size={26} />
						<p>Счёт появится после подбора девяти позиций.</p>
					</>
				)}
			</div>

			{ready ? (
				<Button asChild>
					<a href={invoice.url} download={invoice.filename}>
						<Download size={18} />
						Скачать счёт (PDF)
					</a>
				</Button>
			) : (
				<Button disabled>
					<Download size={18} />
					Скачать счёт (PDF)
				</Button>
			)}

			<small>
				<Info size={15} />
				Учебный счёт, не для оплаты
			</small>
		</aside>
	)
}
