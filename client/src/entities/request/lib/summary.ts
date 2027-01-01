import type { Product } from '../model/request.types'

import { filterProducts } from './products'

export function summarize(items: Product[]) {
	const matched = filterProducts(items, 'matched')
	const total = matched.reduce(
		(sum, item) => sum + (item.lineTotalKopecks ?? 0),
		0
	)

	return {
		count: matched.length,
		length: items.length,
		percent: items.length
			? Math.round((matched.length / items.length) * 100)
			: 0,
		total
	}
}
