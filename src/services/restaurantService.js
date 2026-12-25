import { request, toQuery } from './api'

export const getRestaurants = (params) => request(`/api/restaurants${toQuery(params)}`)

export const getRestaurant = (id) => request(`/api/restaurants/${id}`)

export const createRestaurant = (body) => request('/api/restaurants', { method: 'POST', body })

export const replaceRestaurant = (id, body) =>
  request(`/api/restaurants/${id}`, { method: 'PUT', body })

export const deleteRestaurant = (id) => request(`/api/restaurants/${id}`, { method: 'DELETE' })
