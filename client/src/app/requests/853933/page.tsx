import { Header } from '@/widgets/header'
import { Overview } from '@/widgets/request/overview'
import { PayerDetails } from '@/widgets/request/payer'
import { ProductTable } from '@/widgets/request/products'

import { DemoControls } from '@/features/demo/demo-controls'
import { DemoProvider } from '@/features/demo/demo-provider'
import { NotificationCenter } from '@/features/demo/notification-center'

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
