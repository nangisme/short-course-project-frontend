import { request, toQuery } from './api'

export const getDrivers = (params) => request(`/api/drivers${toQuery(params)}`)

export const createDriver = (body) => request('/api/drivers', { method: 'POST', body })

export const updateDriver = (id, body) => request(`/api/drivers/${id}`, { method: 'PATCH', body })

export const deleteDriver = (id) => request(`/api/drivers/${id}`, { method: 'DELETE' })
