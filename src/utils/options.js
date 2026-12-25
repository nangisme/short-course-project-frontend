import { toLabel } from './format'

// The choices of the select boxes. The values are the same as in the API.
const toOptions = (values) => values.map((value) => ({ value, label: toLabel(value) }))

export const CATEGORIES = toOptions(['khmer', 'chinese', 'fast-food', 'drinks', 'other'])

export const VEHICLES = toOptions(['motorbike', 'tuktuk', 'car'])

export const STATUSES = toOptions(['pending', 'preparing', 'delivered', 'cancelled'])

export const STARS = [5, 4, 3, 2, 1].map((value) => ({ value, label: `★ ${value}` }))

export const AVAILABILITY = [
  { value: 'true', label: 'Available' },
  { value: 'false', label: 'Not available' },
]
