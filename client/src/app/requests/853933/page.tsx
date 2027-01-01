import { Header } from '@/widgets/header'
import { Overview } from '@/widgets/request/overview'
import { PayerDetails } from '@/widgets/request/payer'
import { ProductTable } from '@/widgets/request/products'

import {
	DemoControls,
	DemoProvider,
	NotificationCenter
} from '@/features/demo/control'

export default function RequestPage() {
	return (
		<>
			<Header>
				<NotificationCenter />
				<DemoControls />
			</Header>
			<main className='shell'>
				<DemoProvider>
					<Overview />
					<ProductTable />
					<PayerDetails />
				</DemoProvider>
			</main>
		</>
	)
}
