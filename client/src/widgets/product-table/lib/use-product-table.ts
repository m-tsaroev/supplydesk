import { useState } from 'react'

import { useDesk } from '@/features/demo'

import {
	type Filter,
	filterProducts,
	products,
	summarize
} from '@/entities/request'

export const useProductTable = () => {
	const count = useDesk(state => state.count)

	const [filter, setFilter] = useState<Filter>('all')

	const items = products(count)
	const visible = filterProducts(items, filter)
	const { total, count: matched, length: all } = summarize(items)

	const counts: Record<Filter, number> = {
		all,
		matched,
		pending: all - matched
	}

	return { filter, setFilter, visible, counts, total }
}
