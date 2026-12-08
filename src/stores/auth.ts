import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from '@/api/auth'
import type { SysMenu, SysUser } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('ljh_token') || '')
  const savedAuth = localStorage.getItem('ljh_auth')
  const parsedAuth = savedAuth ? JSON.parse(savedAuth) : null

  const user = ref<SysUser | null>(parsedAuth?.user || null)
  const menus = ref<SysMenu[]>(parsedAuth?.menus || [])
  const perms = ref<string[]>(parsedAuth?.perms || [])

  const isLoggedIn = computed(() => Boolean(token.value))
  const roleCode = computed(() => user.value?.role?.code || '')
  const isAdmin = computed(() => roleCode.value === 'super_admin' || roleCode.value === 'college_admin')

  function persist() {
    localStorage.setItem('ljh_token', token.value)
    localStorage.setItem(
      'ljh_auth',
      JSON.stringify({ user: user.value, menus: menus.value, perms: perms.value })
    )
  }

  async function login(username: string, password: string) {
    const res = await authApi.login({ username, password })
    token.value = res.token
    user.value = res.user
    menus.value = res.menus || []
    perms.value = res.perms || []
    persist()
  }

  async function refreshProfile() {
    if (!token.value) return
    const res = await authApi.me()
    user.value = res.user
    menus.value = res.menus || []
    perms.value = res.perms || []
    persist()
  }

  function logout() {
    token.value = ''
    user.value = null
    menus.value = []
    perms.value = []
    localStorage.removeItem('ljh_token')
    localStorage.removeItem('ljh_auth')
  }

  return {
    token,
    user,
    menus,
    perms,
    isLoggedIn,
    roleCode,
    isAdmin,
    login,
    refreshProfile,
    logout
  }
})
