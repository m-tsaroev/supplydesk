import { Slot } from '@radix-ui/react-slot'

import { cn } from '@/shared/lib/cn'

import type { ButtonProps } from './button.types'
import { buttonVariants } from './button.variants'

export const Button = (props: ButtonProps) => {
	const { className, variant, size, asChild = false, ...buttonProps } = props

	const Comp = asChild ? Slot : 'button'

	return (
		<Comp
			data-slot='button'
			className={cn(buttonVariants({ variant, size, className }))}
			{...buttonProps}
		/>
	)
}
