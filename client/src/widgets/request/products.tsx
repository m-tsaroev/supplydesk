'use client'

import { SearchX } from 'lucide-react'
import { useState } from 'react'

import { useDesk } from '@/features/demo/store'

import {
	type Filter,
	filterProducts,
	money,
	products,
	summarize
} from '@/entities/request/model'

import { columns } from './columns'
import { ProductRow } from './product-row'

import styles from './products.module.scss'

const filters = {
	all: 'Все',
	matched: 'Подобранные',
	pending: 'Ожидают подбора'
} as const

export const ProductTable = () => {
	const count = useDesk(state => state.count)

	const [filter, setFilter] = useState<Filter>('all')

	const items = products(count)
	const visible = filterProducts(items, filter)
	const { total } = summarize(items)

	return (
		<section id='products' className={'panel ' + styles.products}>
			<div className={styles.toolbar}>
				<h2>Товарные позиции</h2>

				<div role='group' aria-label='Фильтр позиций' className={styles.tabs}>
					{(Object.keys(filters) as Filter[]).map(id => (
						<button
							type='button'
							aria-pressed={filter === id}
							key={id}
							onClick={() => setFilter(id)}
						>
							{filters[id]}
							<span>{filterProducts(items, id).length}</span>
						</button>
					))}
				</div>
			</div>

			<table aria-label='Товары из заявки и предложения поставщика'>
				<thead>
					<tr>
						{columns.map(label => (
							<th key={label} scope='col'>
								{label}
							</th>
						))}
					</tr>
				</thead>

				<tbody>
					{visible.map(item => (
						<ProductRow key={item.id} item={item} />
					))}
				</tbody>
			</table>

			{!visible.length && (
				<p className={styles.empty}>
					<SearchX size={20} />
					Подобранных товаров пока нет
				</p>
			)}

			<div className={styles.total}>
				Итого по подобранным позициям
				<strong>{count ? money(total) : '—'}</strong>
			</div>
		</section>
	)
}
