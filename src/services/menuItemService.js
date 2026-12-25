import { request, toQuery } from './api'

export const getMenuItems = (params) => request(`/api/menu-items${toQuery(params)}`)

export const getMenuItem = (id) => request(`/api/menu-items/${id}`)

export const createMenuItem = (body) => request('/api/menu-items', { method: 'POST', body })

export const updateMenuItem = (id, body) =>
  request(`/api/menu-items/${id}`, { method: 'PATCH', body })

export const deleteMenuItem = (id) => request(`/api/menu-items/${id}`, { method: 'DELETE' })
