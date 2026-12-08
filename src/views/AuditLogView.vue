<template>
  <div class="card bg-base-100 shadow border border-base-300">
    <div class="card-body">
      <h3 class="card-title text-base mb-2">系统 AOP 切面审计日志</h3>
      <div class="flex flex-wrap gap-2 items-center mb-3">
        <select v-model="filters.module" class="select select-bordered select-sm">
          <option value="">全部模块</option>
          <option value="auth">认证(auth)</option>
          <option value="evaluation">评价(evaluation)</option>
          <option value="hardware">硬件(hardware)</option>
          <option value="admin">管理配置(admin)</option>
          <option value="stats">统计导出(stats)</option>
        </select>
        <select v-model="filters.status" class="select select-bordered select-sm">
          <option value="">全部状态</option>
          <option value="success">成功</option>
          <option value="fail">失败</option>
        </select>
        <input v-model="filters.username" class="input input-bordered input-sm w-44" placeholder="操作用户名" />
        <button class="btn btn-primary btn-sm" @click="loadLogs">查询</button>
      </div>

      <div class="overflow-x-auto">
        <table class="table table-zebra table-sm w-full">
          <thead>
            <tr>
              <th>ID</th>
              <th>操作账号</th>
              <th>角色</th>
              <th>模块</th>
              <th>切面动作</th>
              <th>方法</th>
              <th>请求路径</th>
              <th>状态</th>
              <th>耗时(ms)</th>
              <th>记录时间</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in logs" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.username }}</td>
              <td>{{ row.role_code }}</td>
              <td>{{ row.module }}</td>
              <td>{{ row.action }}</td>
              <td class="font-mono">{{ row.http_method }}</td>
              <td class="font-mono text-xs">{{ row.request_path }}</td>
              <td>
                <span class="badge badge-xs" :class="row.status === 'success' ? 'badge-success' : 'badge-error'">
                  {{ row.status }}
                </span>
              </td>
              <td>{{ row.duration_ms }}</td>
              <td class="text-xs">{{ row.created_at }}</td>
              <td><button class="btn btn-link btn-xs" @click="showDetail(row)">查看</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': detailDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">AOP 审计日志详情（已自动脱敏敏感字段）</h3>
        <div class="flex flex-col gap-2 text-sm bg-base-200 p-3 rounded-box break-all">
          <div><span class="font-semibold">操作用户：</span>{{ currentLog?.username }} ({{ currentLog?.role_code }})</div>
          <div><span class="font-semibold">客户端 IP：</span>{{ currentLog?.client_ip }}</div>
          <div><span class="font-semibold">请求体：</span>{{ currentLog?.request_body || '无' }}</div>
          <div><span class="font-semibold">错误信息：</span>{{ currentLog?.error_msg || '无' }}</div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="detailDialog = false">关闭</button>
        </div>
      </div>
    </dialog>
  </div>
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
