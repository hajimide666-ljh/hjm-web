<template>
  <div class="flex flex-col gap-4">
    <div class="card bg-base-100 shadow border border-base-300">
      <div class="card-body">
        <h3 class="card-title text-base">教室 ESP8266 硬件终端状态监控</h3>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>设备编号</th>
                <th>终端名称</th>
                <th>安装教室</th>
                <th>在线状态</th>
                <th>当前绑定评价任务</th>
                <th>LED状态屏</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in devices" :key="row.id">
                <td class="font-mono text-xs">{{ row.device_code }}</td>
                <td class="font-medium">{{ row.device_name }}</td>
                <td>{{ row.classroom }}</td>
                <td>
                  <span class="badge badge-sm" :class="row.online_status === 1 ? 'badge-success' : 'badge-error'">
                    {{ row.online_status === 1 ? '在线' : '离线' }}
                  </span>
                </td>
                <td>{{ row.current_task?.title || '未绑定' }}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <span class="badge badge-sm" :class="ledBadgeClass(row.led_mode)">{{ row.led_mode }}</span>
                    <span class="text-xs opacity-80">{{ row.led_text }}</span>
                  </div>
                </td>
                <td class="flex gap-2">
                  <button class="btn btn-link btn-xs" @click="openBindDialog(row)">绑定任务</button>
                  <button class="btn btn-link text-warning btn-xs" @click="openLedDialog(row)">下发LED指令</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card bg-base-100 shadow border border-base-300">
      <div class="card-body">
        <h3 class="card-title text-base">USB IC 读卡器 & 壁挂触控终端 MQTT 联调模拟器</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <select v-model="simCard.device_code" class="select select-bordered select-sm w-full">
              <option v-for="d in devices" :key="d.device_code" :value="d.device_code">
                {{ d.classroom }} ({{ d.device_code }})
              </option>
            </select>
            <input v-model="simCard.raw_card" class="input input-bordered input-sm w-full" placeholder="串口帧 AA550404D1E2F1C6 或卡号 04D1E2F1" />
            <div class="flex gap-2">
              <button class="btn btn-primary btn-sm" @click="runSimCard">模拟刷卡鉴权</button>
              <button class="btn btn-outline btn-sm" @click="simCard.raw_card = 'AA550404D1E2F1C6'">填充串口帧(刘同学)</button>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <select v-model="simEval.task_id" class="select select-bordered select-sm w-full">
              <option v-for="t in tasks" :key="t.id" :value="t.id">{{ t.title }}</option>
            </select>
            <div class="grid grid-cols-2 gap-2">
              <input v-model.number="simEval.target_user_id" type="number" min="1" class="input input-bordered input-sm" placeholder="被评对象ID" />
              <input v-model.number="simEval.quick_score" type="number" min="0" max="100" class="input input-bordered input-sm" placeholder="触控屏评分" />
            </div>
            <div>
              <button class="btn btn-success btn-sm" @click="runSimSubmit">模拟触控终端线下提交</button>
            </div>
          </div>
        </div>
        <div v-if="simResult" role="alert" class="alert alert-info alert-soft mt-3 text-xs break-all">
          <span>{{ simResult }}</span>
        </div>
      </div>
    </div>

    <div class="card bg-base-100 shadow border border-base-300">
      <div class="card-body">
        <div class="flex justify-between items-center mb-2">
          <h3 class="card-title text-base">MQTT 硬件上下行通信日志 (hw_comm_logs)</h3>
          <button class="btn btn-outline btn-xs" @click="loadAll">刷新日志</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-zebra table-xs w-full">
            <thead>
              <tr>
                <th>设备号</th>
                <th>方向</th>
                <th>消息类型</th>
                <th>MQTT Topic</th>
                <th>IC卡UID</th>
                <th>确认状态</th>
                <th>JSON Payload</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in logs" :key="row.id">
                <td class="font-mono">{{ row.device_code }}</td>
                <td>
                  <span class="badge badge-xs" :class="row.direction === 'uplink' ? 'badge-primary' : 'badge-success'">
                    {{ row.direction === 'uplink' ? '上行' : '下行' }}
                  </span>
                </td>
                <td>{{ row.msg_type }}</td>
                <td class="font-mono">{{ row.topic }}</td>
                <td class="font-mono">{{ row.card_uid }}</td>
                <td>
                  <span class="badge badge-xs" :class="row.ack_status === 'ok' ? 'badge-success' : 'badge-warning'">
                    {{ row.ack_status }}
                  </span>
                </td>
                <td class="max-w-xs truncate">{{ row.payload }}</td>
                <td>{{ row.created_at }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': bindDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">绑定教室评价任务</h3>
        <div class="flex flex-col gap-2">
          <input v-model="bindForm.device_code" disabled class="input input-bordered w-full" />
          <select v-model="bindForm.current_task_id" class="select select-bordered w-full">
            <option v-for="t in tasks" :key="t.id" :value="t.id">{{ t.title }}</option>
          </select>
        </div>
        <div class="modal-action">
          <button class="btn" @click="bindDialog = false">取消</button>
          <button class="btn btn-primary" @click="saveBind">保存并同步至ESP8266</button>
        </div>
      </div>
    </dialog>

    <dialog class="modal" :class="{ 'modal-open': ledDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">下发 LED 状态提示屏控制指令</h3>
        <div class="flex flex-col gap-2">
          <select v-model="ledForm.mode" class="select select-bordered w-full">
            <option value="idle">待机蓝灯 (idle)</option>
            <option value="active">评价呼吸青灯 (active)</option>
            <option value="success">成功绿灯 (success)</option>
            <option value="warning">防重黄灯 (warning)</option>
            <option value="error">故障红灯 (error)</option>
          </select>
          <input v-model="ledForm.text" class="input input-bordered w-full" placeholder="LED显示文字" />
        </div>
        <div class="modal-action">
          <button class="btn" @click="ledDialog = false">取消</button>
          <button class="btn btn-primary" @click="sendLED">下发指令</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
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

function ledBadgeClass(mode: string) {
  if (mode === 'success') return 'badge-success'
  if (mode === 'warning') return 'badge-warning'
  if (mode === 'error') return 'badge-error'
  if (mode === 'active') return 'badge-primary'
  return 'badge-ghost'
}

function openBindDialog(dev: HwDevice) {
  bindForm.device_code = dev.device_code
  bindForm.current_task_id = dev.current_task_id || undefined
  bindDialog.value = true
}

async function saveBind() {
  await hardwareApi.updateDevice(bindForm.device_code, { current_task_id: bindForm.current_task_id })
  toast.success('任务已绑定并下发 task_sync')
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
  toast.success('LED 控制指令已下发')
  ledDialog.value = false
  await loadAll()
}

async function runSimCard() {
  const res = await hardwareApi.simulateCard(simCard)
  simResult.value = `刷卡响应: ${JSON.stringify(res)}`
  if (res.code === 0) {
    toast.success(`刷卡鉴权成功：${res.real_name} (${res.card_uid})`)
  } else {
    toast.warning(res.message)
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
    toast.success(`线下评价成功，总分：${res.total_score}`)
  } else {
    toast.warning(`被系统拦截 [${res.code}]: ${res.message}`)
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
