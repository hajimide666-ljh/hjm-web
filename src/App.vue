<template>
  <div data-theme="corporate" class="min-h-screen bg-base-200 text-base-content">
    <router-view />
    <div v-if="toastState.items.length" class="toast toast-top toast-center z-50">
      <div
        v-for="item in toastState.items"
        :key="item.id"
        class="alert shadow-lg"
        :class="{
          'alert-success': item.type === 'success',
          'alert-error': item.type === 'error',
          'alert-warning': item.type === 'warning',
          'alert-info': item.type === 'info'
        }"
      >
        <span>{{ item.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { toastState } from '@/utils/toast'
</script>
