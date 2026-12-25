<script setup>
// One drawing for each food category. Without a category it shows a plate.
defineProps({ category: { type: String, default: '' } })
</script>

<template>
  <svg
    viewBox="0 0 64 64"
    fill="#fff"
    stroke="#141414"
    stroke-width="3"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Grilled fish -->
    <g v-if="category === 'khmer'">
      <path d="M44 32l15-12v24z" />
      <path d="M4 32c8-13 18-17 26-17s15 8 19 17c-4 9-11 17-19 17S12 45 4 32z" />
      <path d="M26 21v22M33 20v24M40 23v18" fill="none" />
      <circle cx="15" cy="29" r="2.500" fill="#141414" stroke="none" />
    </g>
    <!-- Noodle bowl -->
    <g v-else-if="category === 'chinese'">
      <path d="M34 32L50 4M42 32L59 8" fill="none" stroke-width="4" />
      <path d="M11 32c0-9 6-13 11-13s7 3 9 5c8-2 14 2 14 8z" />
      <path d="M19 32c0-4 2-6 5-6M28 32c0-3 2-4 5-4" fill="none" />
      <path d="M4 32h56c0 12-7 19-15 22v5H19v-5C11 51 4 44 4 32z" />
      <path d="M8 41h48" fill="none" />
    </g>
    <!-- Burger -->
    <g v-else-if="category === 'fast-food'">
      <path d="M7 27C7 14 18 8 32 8s25 6 25 19z" />
      <path d="M21 17h4M32 15h4M42 19h4" fill="none" />
      <path d="M5 27h54v5l-7 6-7-6-7 6-6-6-7 6-7-6-7 6-6-6z" />
      <path d="M7 40h50v6H7z" fill="#141414" />
      <path d="M7 46h50c0 7-3 10-8 10H15c-5 0-8-3-8-10z" />
    </g>
    <!-- Iced drink -->
    <g v-else-if="category === 'drinks'">
      <path d="M33 18L39 3h11" fill="none" stroke-width="4" />
      <path d="M14 18h36l-5 42H19z" />
      <path d="M16 32h32l-3 28H19z" fill="#141414" />
      <path d="M22 26l9-3 3 9-9 3zM35 35l8-1 1 8-8 1z" />
      <path d="M10 13h44v6H10z" />
    </g>
    <!-- Covered dish -->
    <g v-else-if="category === 'other'">
      <circle cx="32" cy="12" r="4" />
      <path d="M7 45c0-17 11-29 25-29s25 12 25 29z" />
      <path d="M15 40c1-8 5-14 11-17" fill="none" />
      <path d="M3 45h58v8H3z" />
    </g>
    <!-- Plate, fork and knife -->
    <g v-else>
      <circle cx="32" cy="32" r="17" />
      <circle cx="32" cy="32" r="9" />
      <path d="M7 6v14M3 6v11c0 3 8 3 8 0V6M7 20v38M57 58V6c-5 4-6 14-5 28h5" fill="none" />
    </g>
  </svg>
</template>
