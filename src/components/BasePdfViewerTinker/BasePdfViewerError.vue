<script setup>
defineProps({
  /**
   * The error message to display
   * @type {string}
   */
  error: {
    type: String,
    default: "",
  },
})
</script>

<template>
  <div>
    {{ error }}
  </div>
</template>

<style lang="scss" scoped>
</style>
