'use client'

import { SearchX } from 'lucide-react'

import { type Filter, money } from '@/entities/request'

import { columns } from '../../config/columns'
import { filters } from '../../config/filters'
import { useProductTable } from '../../lib/use-product-table'
import { ProductRow } from '../product-row/product-row'

import styles from './product-table.module.scss'

export const ProductTable = () => {
	const { filter, setFilter, visible, counts, total } = useProductTable()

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
							<span>{counts[id]}</span>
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
				<strong>{counts.matched ? money(total) : '—'}</strong>
			</div>
		</section>
	)
}
