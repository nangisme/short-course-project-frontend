export const formatMoney = (amount) => `$${amount.toFixed(2)}`

export const formatDate = (date) =>
  new Date(date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

// Only the fields that are different, for PATCH requests
export const changedFields = (before, after) =>
  Object.fromEntries(Object.entries(after).filter(([key, value]) => value !== before[key]))

// "fast-food" becomes "Fast food"
export const toLabel = (value) => {
  const text = value.replaceAll('-', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
