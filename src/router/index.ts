import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true, title: '系统登录' }
    },
    {
      path: '/',
      component: () => import('@/layout/MainLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: { title: '统计分析台' }
        },
        {
          path: 'evaluations',
          name: 'Evaluations',
          component: () => import('@/views/EvaluationCenterView.vue'),
          meta: { title: '在线评价中心' }
        },
        {
          path: 'courses',
          name: 'Courses',
          component: () => import('@/views/CourseScheduleView.vue'),
          meta: { title: '课程与课程表' }
        },
        {
          path: 'tasks',
          name: 'Tasks',
          component: () => import('@/views/TemplateTaskView.vue'),
          meta: { title: '模板与任务管理', roles: ['super_admin', 'college_admin'] }
        },
        {
          path: 'users',
          name: 'Users',
          component: () => import('@/views/UserManageView.vue'),
          meta: { title: '用户分级管理', roles: ['super_admin', 'college_admin'] }
        },
        {
          path: 'hardware',
          name: 'Hardware',
          component: () => import('@/views/HardwareMonitorView.vue'),
          meta: { title: '硬件终端监控', roles: ['super_admin', 'college_admin'] }
        },
        {
          path: 'audit-logs',
          name: 'AuditLogs',
          component: () => import('@/views/AuditLogView.vue'),
          meta: { title: '系统AOP日志', roles: ['super_admin'] }
        }
      ]
    }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.public) {
    if (auth.isLoggedIn && to.path === '/login') {
      return '/dashboard'
    }
    return true
  }
  if (!auth.isLoggedIn) {
    return '/login'
  }
  const allowedRoles = to.meta.roles as string[] | undefined
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(auth.roleCode)) {
    return '/evaluations'
  }
  return true
})

export default router
