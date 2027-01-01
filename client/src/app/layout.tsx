import type { Metadata } from 'next'

import './globals.css'

export const metadata: Metadata = {
	title: 'SupplyDesk — кабинет покупателя',
	description: 'Кабинет покупателя торговой компании'
}

type RootLayoutProps = Readonly<{
	children: React.ReactNode
}>

const RootLayout = (props: RootLayoutProps) => {
	const { children } = props

	return (
		<html lang='ru'>
			<body>{children}</body>
		</html>
	)
}

export default RootLayout
