<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl border border-base-300">
      <div class="card-body gap-4">
        <h2 class="card-title text-primary text-xl font-bold">课程教学评价服务管理系统</h2>

        <form class="flex flex-col gap-3" @submit.prevent="handleLogin">
          <fieldset class="fieldset">
            <legend class="fieldset-legend">工号 / 学号 / 管理员账号</legend>
            <label class="input input-bordered w-full flex items-center gap-2">
              <User class="w-4 h-4 opacity-60" />
              <input v-model="form.username" type="text" class="grow" placeholder="请输入账号" />
            </label>
          </fieldset>

          <fieldset class="fieldset">
            <legend class="fieldset-legend">登录密码</legend>
            <label class="input input-bordered w-full flex items-center gap-2">
              <Lock class="w-4 h-4 opacity-60" />
              <input
                v-model="form.password"
                type="password"
                class="grow"
                placeholder="请输入密码"
                @keyup.enter="handleLogin"
              />
            </label>
          </fieldset>

          <button type="submit" class="btn btn-primary w-full mt-2" :disabled="loading">
            <span v-if="loading" class="loading loading-spinner loading-sm"></span>
            登 录 系 统
          </button>
        </form>

        <div class="divider text-xs text-base-content/60 my-1">快捷填充演示账号（密码均为 123456）</div>

        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-xs btn-error btn-outline" @click="fillAccount('admin')">
            超级管理员 (admin)
          </button>
          <button type="button" class="btn btn-xs btn-warning btn-outline" @click="fillAccount('dean_cs')">
            院级管理员 (dean_cs)
          </button>
          <button type="button" class="btn btn-xs btn-success btn-outline" @click="fillAccount('T1001')">
            授课教师 (T1001)
          </button>
          <button type="button" class="btn btn-xs btn-info btn-outline" @click="fillAccount('S2023001')">
            在校学生 (S2023001)
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock, User } from 'lucide-vue-next'
import { toast } from '@/utils/toast'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: '123456'
})

function fillAccount(username: string) {
  form.username = username
  form.password = '123456'
}

async function handleLogin() {
  if (!form.username || !form.password) {
    toast.warning('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    await auth.login(form.username, form.password)
    toast.success('登录成功')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>
