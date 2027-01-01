import order from '../config/order.json'

export const items = order.items
export const itemCount = items.length
export const currencyCode = order.currency

export const { payer, invoice, number: requestNumber } = order

export const available = items.filter(item => item.status === 'matched').length
