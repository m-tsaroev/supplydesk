'use client'

import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, Play, RotateCcw, Settings, Square } from 'lucide-react'
import toast from 'react-hot-toast'

import { type Stage, available, stages } from '@/entities/request'

import { Button } from '@/shared/ui/button'

import { usePlayback } from '../../lib/use-playback'
import { duration } from '../../model/scenario'
import { useDesk } from '../../model/store'
import { MenuPanel } from '../menu-panel/menu-panel'

import panelStyles from '../menu-panel/menu-panel.module.scss'
import styles from './demo-controls.module.scss'

export const DemoControls = () => {
	const { stage, select, count, paid, togglePaid } = useDesk()
	const { running, elapsed, togglePlayback, resetPlayback } = usePlayback()

	const handleStageChange = (value: string) => {
		toast.dismiss()
		select(Number(value) as Stage)
	}

	const startLabel =
		elapsed === null ? 'Запустить демонстрацию' : 'Запустить повторно'

	return (
		<Menu.Root>
			<Menu.Trigger asChild>
				<Button
					size='icon'
					variant='ghost'
					title='Демонстрационный режим'
					aria-label='Демонстрационный режим'
				>
					<Settings size={21} />
				</Button>
			</Menu.Trigger>

			<MenuPanel label='Демонстрационный режим'>
				<Menu.Label className={panelStyles.heading}>Демонстрация</Menu.Label>
				<Menu.Label className={styles.caption}>Этап обработки</Menu.Label>

				<Menu.RadioGroup
					value={String(stage)}
					onValueChange={handleStageChange}
				>
					{stages.map((label, i) => (
						<Menu.RadioItem
							key={label}
							className={styles.item}
							value={String(i)}
						>
							<span>{i + 1}</span>
							{label}
							<Menu.ItemIndicator>
								<Check size={17} />
							</Menu.ItemIndicator>
						</Menu.RadioItem>
					))}
				</Menu.RadioGroup>

				<Menu.Separator className={styles.line} />

				<Menu.CheckboxItem
					className={styles.item}
					checked={paid}
					disabled={count !== available}
					onSelect={e => e.preventDefault()}
					onCheckedChange={togglePaid}
				>
					Счёт оплачен
					<span className={styles.switch} />
				</Menu.CheckboxItem>
				{count !== available && (
					<p className={panelStyles.help}>Доступно после формирования счёта</p>
				)}
				<Menu.Item className={styles.item} onSelect={resetPlayback}>
					<RotateCcw size={17} />
					Вернуть исходные данные
				</Menu.Item>

				<Menu.Separator className={styles.line} />
				<Menu.Label className={styles.caption}>
					Автоматический сценарий · {duration} с
				</Menu.Label>
				<Menu.Item asChild>
					<Button className='w-full' onClick={togglePlayback}>
						{running ? <Square size={16} /> : <Play size={16} />}
						{running ? 'Остановить' : startLabel}
					</Button>
				</Menu.Item>
			</MenuPanel>
		</Menu.Root>
	)
}
