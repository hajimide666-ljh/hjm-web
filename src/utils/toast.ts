import { reactive } from 'vue'

export interface ToastItem {
  id: number
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

export const toastState = reactive<{ items: ToastItem[] }>({
  items: []
})

let nextId = 1

function pushToast(type: ToastItem['type'], message: string) {
  const id = nextId++
  toastState.items.push({ id, type, message })
  setTimeout(() => {
    const idx = toastState.items.findIndex((t) => t.id === id)
    if (idx !== -1) toastState.items.splice(idx, 1)
  }, 3200)
}

export const toast = {
  success: (msg: string) => pushToast('success', msg),
  error: (msg: string) => pushToast('error', msg),
  warning: (msg: string) => pushToast('warning', msg),
  info: (msg: string) => pushToast('info', msg)
}
