import { Header } from '@/widgets/header'
import { PayerDetails } from '@/widgets/payer-details'
import { ProductTable } from '@/widgets/product-table'
import { Overview } from '@/widgets/request-overview'

import { DemoControls, DemoProvider, NotificationCenter } from '@/features/demo'

const RequestPage = () => {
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

export default RequestPage
