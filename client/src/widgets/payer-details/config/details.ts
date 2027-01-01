import { payer } from '@/entities/request'

export const details = {
	Организация: payer.name,
	ИНН: payer.inn,
	КПП: payer.kpp,
	Адрес: payer.address,
	'Электронная почта': payer.email
}
