import { transition, useDesk } from '@/features/demo'

import { products, summarize } from '@/entities/request'

import { description } from './description'

export const useOverview = () => {
	const { stage, count, elapsed } = useDesk()

	const summary = summarize(products(count))
	const progress = transition(stage, elapsed, count)

	const message = description(stage, summary)

	return { stage, summary, progress, message }
}
