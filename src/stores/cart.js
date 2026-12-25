import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'brutaleats-cart'

const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export const useCartStore = defineStore('cart', () => {
  const saved = readSaved()

  const restaurant = ref(saved.restaurant ?? null) // { _id, name }
  const items = ref(saved.items ?? []) // [{ menuItem, name, price, quantity }]
  const customerPhone = ref(saved.customerPhone ?? '') // from the last order

  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  // Only an estimate: the server calculates the real total
  const estimate = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
  )

  const isFromAnotherRestaurant = (id) => items.value.length > 0 && restaurant.value._id !== id

  function add({ _id, name }, menuItem) {
    restaurant.value = { _id, name }
    const line = items.value.find((item) => item.menuItem === menuItem._id)
    if (line) line.quantity++
    else {
      const { _id: id, name: itemName, price } = menuItem
      items.value.push({ menuItem: id, name: itemName, price, quantity: 1 })
    }
  }

  function changeQuantity(line, change) {
    line.quantity = Math.max(1, line.quantity + change)
  }

  function remove(line) {
    items.value = items.value.filter((item) => item !== line)
  }

  function clear() {
    items.value = []
    restaurant.value = null
  }

  // Save every change, so the cart is still there after a refresh
  watch(
    [restaurant, items, customerPhone],
    () => {
      const data = {
        restaurant: restaurant.value,
        items: items.value,
        customerPhone: customerPhone.value,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    },
    { deep: true },
  )

  return {
    restaurant,
    items,
    customerPhone,
    count,
    estimate,
    isFromAnotherRestaurant,
    add,
    changeQuantity,
    remove,
    clear,
  }
})
