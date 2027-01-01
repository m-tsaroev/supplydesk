import { currencyCode } from '../model/request'

const currency = new Intl.NumberFormat('ru-RU', {
	style: 'currency',
	currency: currencyCode,
	minimumFractionDigits: 0,
	maximumFractionDigits: 2
})

export function money(kopecks: number | null) {
	return kopecks === null ? '—' : currency.format(kopecks / 100)
}
