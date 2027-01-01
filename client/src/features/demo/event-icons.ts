import {
	BadgeCheck,
	Check,
	ClipboardList,
	FileText,
	type LucideIcon,
	PackageCheck
} from 'lucide-react'

import type { EventId } from '@/entities/request/model'

export const eventIcons: Record<EventId, LucideIcon> = {
	received: ClipboardList,
	matching: PackageCheck,
	matched: PackageCheck,
	invoice: FileText,
	agreed: Check,
	purchasing: ClipboardList,
	paid: BadgeCheck
}
