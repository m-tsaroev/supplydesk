import toast from 'react-hot-toast'

import { useDesk } from '../model/store'

export const usePlayback = () => {
	const running = useDesk(state => state.running)
	const elapsed = useDesk(state => state.elapsed)
	const start = useDesk(state => state.start)
	const stop = useDesk(state => state.stop)
	const reset = useDesk(state => state.reset)

	const togglePlayback = () => {
		toast.dismiss()

		if (running) {
			stop()
		} else {
			start()
		}
	}

	const resetPlayback = () => {
		toast.dismiss()
		reset()
	}

	return { running, elapsed, togglePlayback, resetPlayback }
}
