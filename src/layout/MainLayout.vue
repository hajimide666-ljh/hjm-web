<template>
  <el-container>
    <el-aside width="220px">
      <el-card shadow="never">
        <template #header>
          <el-space direction="vertical" alignment="flex-start" :size="4">
            <el-text type="primary" size="large" tag="b">教学评价协同平台</el-text>
            <el-tag size="small" type="info">Gin + Vue3 + MQTT</el-tag>
          </el-space>
        </template>
        <el-menu :default-active="route.path" router>
          <el-menu-item v-for="menu in visibleMenus" :key="menu.path" :index="menu.path">
            <el-icon>
              <component :is="menu.icon || 'Menu'" />
            </el-icon>
            <span>{{ menu.name }}</span>
          </el-menu-item>
        </el-menu>
      </el-card>
    </el-aside>

    <el-container>
      <el-header height="64px">
        <el-card shadow="never">
          <el-row justify="space-between" align="middle">
            <el-col :span="12">
              <el-space>
                <el-tag type="primary" effect="plain">{{ route.meta.title || '工作台' }}</el-tag>
                <el-text type="info" size="small">线上线下双通道 · 多阶段互评闭环</el-text>
              </el-space>
            </el-col>
            <el-col :span="12">
              <el-row justify="end" align="middle">
                <el-space>
                  <el-tag type="success">{{ auth.user?.role?.name || '用户' }}</el-tag>
                  <el-tag type="warning" effect="plain">{{ auth.user?.user_level || auth.user?.username }}</el-tag>
                  <el-text tag="b">{{ auth.user?.real_name }} ({{ auth.user?.username }})</el-text>
                  <el-button type="danger" plain size="small" @click="handleLogout">退出登录</el-button>
                </el-space>
              </el-row>
            </el-col>
          </el-row>
        </el-card>
      </el-header>

      <el-main>
        <el-scrollbar height="calc(100vh - 108px)">
          <router-view />
        </el-scrollbar>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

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
