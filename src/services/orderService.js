import { request, toQuery } from './api'

export const createOrder = (body) => request('/api/orders', { method: 'POST', body })

export const getOrders = (params) => request(`/api/orders${toQuery(params)}`)

export const getOrder = (id) => request(`/api/orders/${id}`)

export const updateOrderStatus = (id, status) =>
  request(`/api/orders/${id}/status`, { method: 'PATCH', body: { status } })

export const assignDriver = (id, driver) =>
  request(`/api/orders/${id}/driver`, { method: 'PATCH', body: { driver } })

export const deleteOrder = (id) => request(`/api/orders/${id}`, { method: 'DELETE' })
