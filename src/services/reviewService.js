import { request, toQuery } from './api'

export const getReviews = (restaurantId, params) =>
  request(`/api/restaurants/${restaurantId}/reviews${toQuery(params)}`)

export const createReview = (restaurantId, body) =>
  request(`/api/restaurants/${restaurantId}/reviews`, { method: 'POST', body })

export const getReview = (id) => request(`/api/reviews/${id}`)

export const updateReview = (id, body) => request(`/api/reviews/${id}`, { method: 'PATCH', body })

export const deleteReview = (id) => request(`/api/reviews/${id}`, { method: 'DELETE' })
