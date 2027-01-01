import { redirect } from 'next/navigation'

import { requestNumber } from '@/entities/request/model'

const Home = () => {
	redirect('/requests/' + requestNumber)
}

export default Home
