<template>
  <el-space direction="vertical" fill :size="16">
    <el-card shadow="never" header="教室 ESP8266 硬件终端状态监控">
      <el-table :data="devices" border stripe>
        <el-table-column prop="device_code" label="设备编号" width="160" />
        <el-table-column prop="device_name" label="终端名称" min-width="180" />
        <el-table-column prop="classroom" label="安装教室" width="120" />
        <el-table-column label="在线状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.online_status === 1 ? 'success' : 'danger'">
              {{ row.online_status === 1 ? '在线' : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前绑定评价任务" min-width="200">
          <template #default="{ row }">{{ row.current_task?.title || '未绑定' }}</template>
        </el-table-column>
        <el-table-column label="LED状态屏" width="220">
          <template #default="{ row }">
            <el-space>
              <el-tag :type="ledTagType(row.led_mode)">{{ row.led_mode }}</el-tag>
              <el-text size="small">{{ row.led_text }}</el-text>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="210">
          <template #default="{ row }">
            <el-button link type="primary" @click="openBindDialog(row)">绑定任务</el-button>
            <el-button link type="warning" @click="openLedDialog(row)">下发LED指令</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never" header="USB IC 读卡器 & 壁挂触控终端 MQTT 联调模拟器">
      <el-row :gutter="16">
        <el-col :xs="24" :md="12">
          <el-form :model="simCard" label-width="110px">
            <el-form-item label="目标硬件终端">
              <el-select v-model="simCard.device_code">
                <el-option v-for="d in devices" :key="d.device_code" :label="`${d.classroom} (${d.device_code})`" :value="d.device_code" />
              </el-select>
            </el-form-item>
            <el-form-item label="USB IC卡数据">
              <el-input v-model="simCard.raw_card" placeholder="串口帧 AA550404D1E2F1C6 或卡号 04D1E2F1" />
            </el-form-item>
            <el-form-item>
              <el-space>
                <el-button type="primary" @click="runSimCard">模拟刷卡鉴权</el-button>
                <el-button size="small" @click="simCard.raw_card = 'AA550404D1E2F1C6'">填充串口帧(刘同学)</el-button>
              </el-space>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-form :model="simEval" label-width="110px">
            <el-form-item label="评价任务">
              <el-select v-model="simEval.task_id">
                <el-option v-for="t in tasks" :key="t.id" :label="t.title" :value="t.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="被评对象ID">
              <el-input-number v-model="simEval.target_user_id" :min="1" />
            </el-form-item>
            <el-form-item label="触控屏评分">
              <el-input-number v-model="simEval.quick_score" :min="0" :max="100" />
            </el-form-item>
            <el-form-item>
              <el-button type="success" @click="runSimSubmit">模拟触控终端线下提交</el-button>
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>
      <el-alert v-if="simResult" :title="simResult" type="info" show-icon :closable="false" />
    </el-card>

    <el-card shadow="never" header="MQTT 硬件上下行通信日志 (hw_comm_logs)">
      <el-button size="small" @click="loadAll">刷新日志</el-button>
      <el-divider />
      <el-table :data="logs" border stripe>
        <el-table-column prop="device_code" label="设备号" width="150" />
        <el-table-column label="方向" width="90">
          <template #default="{ row }">
            <el-tag :type="row.direction === 'uplink' ? 'primary' : 'success'">
              {{ row.direction === 'uplink' ? '上行' : '下行' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="msg_type" label="消息类型" width="110" />
        <el-table-column prop="topic" label="MQTT Topic" min-width="220" />
        <el-table-column prop="card_uid" label="IC卡UID" width="110" />
        <el-table-column label="确认状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.ack_status === 'ok' ? 'success' : 'warning'">{{ row.ack_status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payload" label="JSON Payload" min-width="260" show-overflow-tooltip />
        <el-table-column prop="created_at" label="时间" width="180" />
      </el-table>
    </el-card>

    <el-dialog v-model="bindDialog" title="绑定教室评价任务" width="460px">
      <el-form label-width="90px">
        <el-form-item label="设备编号"><el-input v-model="bindForm.device_code" disabled /></el-form-item>
        <el-form-item label="绑定任务">
          <el-select v-model="bindForm.current_task_id">
            <el-option v-for="t in tasks" :key="t.id" :label="t.title" :value="t.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bindDialog = false">取消</el-button>
        <el-button type="primary" @click="saveBind">保存并同步至ESP8266</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="ledDialog" title="下发 LED 状态提示屏控制指令" width="460px">
      <el-form :model="ledForm" label-width="90px">
        <el-form-item label="LED模式">
          <el-select v-model="ledForm.mode">
            <el-option label="待机蓝灯 (idle)" value="idle" />
            <el-option label="评价呼吸青灯 (active)" value="active" />
            <el-option label="成功绿灯 (success)" value="success" />
            <el-option label="防重黄灯 (warning)" value="warning" />
            <el-option label="故障红灯 (error)" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="显示文字"><el-input v-model="ledForm.text" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ledDialog = false">取消</el-button>
        <el-button type="primary" @click="sendLED">下发指令</el-button>
      </template>
    </el-dialog>
  </el-space>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { hardwareApi } from '@/api/hardware'
import { evaluationApi } from '@/api/evaluation'
import type { EvalTask, HwCommLog, HwDevice } from '@/types/api'

const devices = ref<HwDevice[]>([])
const logs = ref<HwCommLog[]>([])
const tasks = ref<EvalTask[]>([])
const simResult = ref('')

const simCard = reactive({
  device_code: 'ESP8266_A301_01',
  raw_card: 'AA550404D1E2F1C6',
  mode: 'serial_frame'
})

const simEval = reactive({
  task_id: 1,
  target_user_id: 3,
  quick_score: 95,
  comment: '教室壁挂触控终端线下评价',
  is_anonymous: true
})

const bindDialog = ref(false)
const bindForm = reactive<{ device_code: string; current_task_id?: number }>({
  device_code: '',
  current_task_id: undefined
})

const ledDialog = ref(false)
const ledForm = reactive({
  device_code: '',
  mode: 'active',
  text: '随堂评价进行中-请刷校园卡'
})

function ledTagType(mode: string) {
  if (mode === 'success') return 'success'
  if (mode === 'warning') return 'warning'
  if (mode === 'error') return 'danger'
  if (mode === 'active') return 'primary'
  return 'info'
}

function openBindDialog(dev: HwDevice) {
  bindForm.device_code = dev.device_code
  bindForm.current_task_id = dev.current_task_id || undefined
  bindDialog.value = true
}

async function saveBind() {
  await hardwareApi.updateDevice(bindForm.device_code, { current_task_id: bindForm.current_task_id })
  ElMessage.success('任务已绑定并下发 task_sync')
  bindDialog.value = false
  await loadAll()
}

function openLedDialog(dev: HwDevice) {
  ledForm.device_code = dev.device_code
  ledForm.mode = dev.led_mode || 'active'
  ledForm.text = dev.led_text || ''
  ledDialog.value = true
}

async function sendLED() {
  await hardwareApi.controlLED(ledForm.device_code, { mode: ledForm.mode, text: ledForm.text })
  ElMessage.success('LED 控制指令已下发')
  ledDialog.value = false
  await loadAll()
}

async function runSimCard() {
  const res = await hardwareApi.simulateCard(simCard)
  simResult.value = `刷卡响应: ${JSON.stringify(res)}`
  if (res.code === 0) {
    ElMessage.success(`刷卡鉴权成功：${res.real_name} (${res.card_uid})`)
  } else {
    ElMessage.warning(res.message)
  }
  await loadAll()
}

async function runSimSubmit() {
  const res = await hardwareApi.simulateSubmit({
    device_code: simCard.device_code,
    raw_card: simCard.raw_card,
    ...simEval
  })
  simResult.value = `线下评价响应: ${JSON.stringify(res)}`
  if (res.code === 0) {
    ElMessage.success(`线下评价成功，总分：${res.total_score}`)
  } else {
    ElMessage.warning(`被系统拦截 [${res.code}]: ${res.message}`)
  }
  await loadAll()
}

async function loadAll() {
  const [devs, lgs, tks] = await Promise.all([
    hardwareApi.listDevices(),
    hardwareApi.listLogs(),
    evaluationApi.listTasks()
  ])
  devices.value = devs
  logs.value = lgs
  tasks.value = tks
}

onMounted(loadAll)
</script>
