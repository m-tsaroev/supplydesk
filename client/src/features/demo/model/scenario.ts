import { type Stage, available, itemCount } from '@/entities/request'

export const duration = 25

const boundaries = [0, 3, 15, 21, duration]

export function scenario(seconds: number) {
	const stage: Stage =
		seconds < boundaries[1]
			? 0
			: seconds < boundaries[2]
				? 1
				: seconds < boundaries[3]
					? 2
					: 3

	const count = Math.floor(
		available *
			Math.min(
				1,
				Math.max(
					0,
					(seconds - boundaries[1]) / (boundaries[2] - boundaries[1] - 1)
				)
			)
	)

	return { stage, count }
}

export function transition(
	stage: Stage,
	elapsed: number | null,
	count: number
) {
	if (stage === 3) return 0
	if (elapsed === null) return stage === 1 ? count / itemCount : 0

	return Math.max(
		0,
		Math.min(
			1,
			(elapsed - boundaries[stage]) /
				(boundaries[stage + 1] - boundaries[stage])
		)
	)
}
