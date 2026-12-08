<template>
  <el-container>
    <el-main>
      <el-row justify="center" align="middle">
        <el-col :xs="22" :sm="16" :md="12" :lg="8">
          <el-divider content-position="center">教学评价与硬件协同系统</el-divider>
          <el-card shadow="always">
            <template #header>
              <el-space direction="vertical" alignment="flex-start" :size="4">
                <el-text type="primary" size="large" tag="b">系统登录</el-text>
                <el-text type="info" size="small">Golang (Gin) + Vue3 (Element Plus) + ESP8266 MQTT</el-text>
              </el-space>
            </template>

            <el-form :model="form" label-position="top" @submit.prevent="handleLogin">
              <el-form-item label="工号 / 学号 / 管理员账号">
                <el-input v-model="form.username" placeholder="请输入账号" prefix-icon="User" clearable />
              </el-form-item>
              <el-form-item label="登录密码">
                <el-input
                  v-model="form.password"
                  type="password"
                  placeholder="请输入密码"
                  prefix-icon="Lock"
                  show-password
                  @keyup.enter="handleLogin"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="loading" @click="handleLogin">登 录 系 统</el-button>
              </el-form-item>
            </el-form>

            <el-divider content-position="left">快捷填充演示账号（密码均为 123456）</el-divider>
            <el-space wrap>
              <el-button size="small" type="danger" plain @click="fillAccount('admin')">超级管理员 (admin)</el-button>
              <el-button size="small" type="warning" plain @click="fillAccount('dean_cs')">院级管理员 (dean_cs)</el-button>
              <el-button size="small" type="success" plain @click="fillAccount('T1001')">授课教师 (T1001)</el-button>
              <el-button size="small" type="primary" plain @click="fillAccount('S2023001')">在校学生 (S2023001)</el-button>
            </el-space>

            <el-divider />
            <el-alert
              title="支持 JWT 无状态认证 + RBAC 权限隔离 + 双重防重互评 + MQTT 硬件终端联调"
              type="info"
              :closable="false"
              show-icon
            />
          </el-card>
        </el-col>
      </el-row>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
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
    ElMessage.warning('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    await auth.login(form.username, form.password)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>
