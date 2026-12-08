<template>
  <div class="drawer lg:drawer-open min-h-screen">
    <input id="main-drawer" type="checkbox" class="drawer-toggle" />

    <div class="drawer-content flex flex-col bg-base-200 min-h-screen">
      <div class="navbar bg-base-100 border-b border-base-300 px-4">
        <div class="flex-none lg:hidden">
          <label for="main-drawer" class="btn btn-square btn-ghost">
            <Menu class="w-5 h-5" />
          </label>
        </div>
        <div class="flex-1 flex items-center gap-3">
          <span class="badge badge-primary badge-outline">{{ route.meta.title || '工作台' }}</span>
          <span class="text-xs text-base-content/60 hidden sm:inline">课程教学评价服务管理系统</span>
        </div>
        <div class="flex-none flex items-center gap-2">
          <span class="badge badge-success badge-soft hidden md:inline-flex">{{ auth.user?.role?.name || '用户' }}</span>
          <span class="badge badge-warning badge-outline hidden sm:inline-flex">{{ auth.user?.user_level || auth.user?.username }}</span>
          <span class="text-sm font-semibold px-2">{{ auth.user?.real_name }} ({{ auth.user?.username }})</span>
          <button class="btn btn-error btn-outline btn-xs" @click="handleLogout">退出登录</button>
        </div>
      </div>

      <main class="flex-1 p-4 md:p-6 overflow-y-auto">
        <router-view />
      </main>
    </div>

    <div class="drawer-side z-40">
      <label for="main-drawer" class="drawer-overlay"></label>
      <aside class="w-60 min-h-full bg-base-100 border-r border-base-300 flex flex-col">
        <div class="p-4 border-b border-base-300">
          <div class="text-base font-bold text-primary">课程教学评价平台</div>
          <div class="mt-1">
            <span class="badge badge-ghost badge-xs">Gin + Vue3 + DaisyUI</span>
          </div>
        </div>
        <ul class="menu p-3 gap-1 w-full">
          <li v-for="menu in visibleMenus" :key="menu.path">
            <router-link :to="menu.path" :class="{ 'menu-active': route.path === menu.path }">
              <component :is="iconMap[menu.icon] || LayoutDashboard" class="w-4 h-4" />
              <span>{{ menu.name }}</span>
            </router-link>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  BarChart3,
  Calendar,
  Cpu,
  Edit3,
  FileText,
  LayoutDashboard,
  ListChecks,
  Menu,
  Users
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const iconMap: Record<string, any> = {
  DataAnalysis: BarChart3,
  EditPen: Edit3,
  Calendar: Calendar,
  List: ListChecks,
  User: Users,
  Cpu: Cpu,
  Document: FileText
}

const visibleMenus = computed(() => {
  if (auth.menus && auth.menus.length > 0) {
    return auth.menus.filter((m) => m.visible && m.menu_type === 'menu')
  }
  return [
    { path: '/dashboard', name: '统计分析台', icon: 'DataAnalysis' },
    { path: '/evaluations', name: '在线评价中心', icon: 'EditPen' },
    { path: '/courses', name: '课程与课程表', icon: 'Calendar' }
  ]
})

onMounted(async () => {
  try {
    await auth.refreshProfile()
  } catch {
    // handled by interceptor
  }
})

async function handleLogout() {
  try {
    await authApi.logout()
  } catch {
    // ignore
  }
  auth.logout()
  router.push('/login')
}
</script>
