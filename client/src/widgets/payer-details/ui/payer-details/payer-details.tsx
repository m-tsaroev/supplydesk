import { Building2 } from 'lucide-react'

import { payer } from '@/entities/request'

import { details } from '../../config/details'

import styles from './payer-details.module.scss'

export const PayerDetails = () => {
	return (
		<section className={'panel ' + styles.details} id='payer'>
			<h2>
				<Building2 size={21} />
				Реквизиты покупателя
			</h2>

			<dl>
				{Object.entries(details).map(([label, value]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>

			<p>{payer.note}</p>
		</section>
	)
}
