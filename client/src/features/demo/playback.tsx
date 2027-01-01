import { Play, RotateCcw, Square, Timer } from 'lucide-react'

import { duration } from '@/entities/request/model'

import { Button } from '@/shared/ui/button'

import { usePlayback } from './use-playback'

import styles from './control.module.scss'

export const Playback = () => {
	const { elapsed, running, togglePlayback, resetPlayback } = usePlayback()

	if (elapsed === null) return null

	const status = running
		? 'Демонстрация'
		: elapsed === duration
			? 'Демонстрация завершена'
			: 'Демонстрация остановлена'

	return (
		<section className={styles.bar}>
			<strong>
				<Timer size={18} />
				{status}
			</strong>
			<span>
				{elapsed} / {duration} с
			</span>

			<progress
				max={duration}
				value={elapsed}
				aria-label='Прогресс демонстрации'
			/>
			<Button variant='outline' size='sm' onClick={togglePlayback}>
				{running ? <Square size={14} /> : <Play size={14} />}
				{running ? 'Остановить' : 'Запустить повторно'}
			</Button>
			<Button size='sm' variant='ghost' onClick={resetPlayback}>
				<RotateCcw size={15} />
				Исходные данные
			</Button>
		</section>
	)
}
