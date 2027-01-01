export function splitShippingEta(eta: string | null) {
	return eta?.replace(/(\d)-(\d)/, '$1–$2').split(' после ')
}
