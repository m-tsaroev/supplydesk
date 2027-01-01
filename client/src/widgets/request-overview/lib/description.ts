import { type Stage, type Summary, available } from '@/entities/request'

export function description(stage: Stage, summary: Summary) {
	if (stage === 0)
		return 'Мы получили заявку и скоро начнём подбор товаров. От вас пока ничего не требуется.'

	if (stage === 2)
		return 'Предложение по девяти позициям согласовано. По последней позиции продолжаем подбор.'

	if (stage === 3)
		return 'Оформляем закупку девяти согласованных товаров. По десятой позиции подбор продолжается.'

	if (summary.count === available)
		return 'Подбираем товар для последней позиции. Итоговая сумма может измениться.'

	return 'Уточняем цены и сроки отгрузки у поставщиков. Сумма обновляется по мере подбора.'
}
