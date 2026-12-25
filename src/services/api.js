const BASE_URL = import.meta.env.VITE_API_URL

// { page: 2, search: '' } becomes "?page=2". Empty values are not sent.
export function toQuery(params = {}) {
  const used = Object.entries(params).filter(([, value]) => value != null && value !== '')
  return used.length ? `?${new URLSearchParams(used)}` : ''
}

// Every request to the API goes through this function
export async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the API. Is the backend running?')
  }

  // 204 means success with no body
  if (response.status === 204) return null

  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(result?.error || `The API sent an error (${response.status})`)
  }
  return result
}
