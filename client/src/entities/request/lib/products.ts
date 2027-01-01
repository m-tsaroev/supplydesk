import { items } from '../model/request'
import type { Filter, Product } from '../model/request.types'

export function products(count: number): Product[] {
	let remaining = count

	return items.map(item =>
		item.status === 'matched' && remaining-- > 0
			? item
			: {
					...item,
					status: 'pending',
					supplierName: null,
					supplierSku: null,
					unitPriceKopecks: null,
					lineTotalKopecks: null,
					shippingEta: null
				}
	)
}

export function filterProducts(items: Product[], filter: Filter) {
	return items.filter(item => filter === 'all' || item.status === filter)
}
