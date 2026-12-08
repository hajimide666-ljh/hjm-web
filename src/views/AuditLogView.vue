<template>
  <el-card shadow="never" header="系统 AOP 切面审计日志">
    <el-form :inline="true" :model="filters">
      <el-form-item label="业务模块">
        <el-select v-model="filters.module" placeholder="全部模块" clearable>
          <el-option label="认证(auth)" value="auth" />
          <el-option label="评价(evaluation)" value="evaluation" />
          <el-option label="硬件(hardware)" value="hardware" />
          <el-option label="管理配置(admin)" value="admin" />
          <el-option label="统计导出(stats)" value="stats" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="filters.status" placeholder="全部" clearable>
          <el-option label="成功" value="success" />
          <el-option label="失败" value="fail" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作用户">
        <el-input v-model="filters.username" placeholder="用户名" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="loadLogs">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="logs" border stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="username" label="操作账号" width="110" />
      <el-table-column prop="role_code" label="角色" width="120" />
      <el-table-column prop="module" label="模块" width="110" />
      <el-table-column prop="action" label="切面动作" min-width="160" />
      <el-table-column prop="http_method" label="方法" width="80" />
      <el-table-column prop="request_path" label="请求路径" min-width="200" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'success' ? 'success' : 'danger'">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="duration_ms" label="耗时(ms)" width="90" />
      <el-table-column prop="created_at" label="记录时间" width="180" />
      <el-table-column label="详情" width="90">
        <template #default="{ row }">
          <el-button link type="primary" @click="showDetail(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="detailDialog" title="AOP 审计日志详情（已自动脱敏敏感字段）" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="操作用户">{{ currentLog?.username }} ({{ currentLog?.role_code }})</el-descriptions-item>
        <el-descriptions-item label="客户端 IP">{{ currentLog?.client_ip }}</el-descriptions-item>
        <el-descriptions-item label="请求体">{{ currentLog?.request_body || '无' }}</el-descriptions-item>
        <el-descriptions-item label="错误信息">{{ currentLog?.error_msg || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { auditApi } from '@/api/audit'
import type { SysAuditLog } from '@/types/api'

const logs = ref<SysAuditLog[]>([])
const detailDialog = ref(false)
const currentLog = ref<SysAuditLog | null>(null)

const filters = reactive({
  module: '',
  status: '',
  username: ''
})

async function loadLogs() {
  const res = await auditApi.listLogs({
    page: 1,
    page_size: 100,
    module: filters.module || undefined,
    status: filters.status || undefined,
    username: filters.username || undefined
  })
  logs.value = res.list
}

function showDetail(row: SysAuditLog) {
  currentLog.value = row
  detailDialog.value = true
}

onMounted(loadLogs)
</script>
