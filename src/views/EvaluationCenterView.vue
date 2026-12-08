<template>
  <div class="card bg-base-100 shadow border border-base-300">
    <div class="card-body">
      <div role="tablist" class="tabs tabs-bordered mb-4">
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'pending' }" @click="activeTab = 'pending'">待评任务与互评</a>
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'submitted' }" @click="activeTab = 'submitted'">我提交的评价</a>
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'received' }" @click="activeTab = 'received'">我收到的评价</a>
      </div>

      <div v-if="activeTab === 'pending'" class="flex flex-col gap-4">
        <div role="alert" class="alert alert-info alert-soft">
          <span>系统已开启双重防重复提交机制（业务层前置校验 + 数据库联合唯一索引约束），每个评价对象仅可评价一次。</span>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>评价任务</th>
                <th>关联课程</th>
                <th>评价阶段</th>
                <th>互评类型</th>
                <th>可评价对象及状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in myTasks" :key="row.id">
                <td class="font-medium">{{ row.title }}</td>
                <td>{{ row.course?.course_name }}</td>
                <td><span class="badge badge-primary badge-outline">{{ stageText(row.stage) }}</span></td>
                <td><span class="badge badge-success badge-outline">{{ evalTypeText(row.eval_type) }}</span></td>
                <td>
                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="t in row.targets || []"
                      :key="t.user_id"
                      class="btn btn-xs"
                      :class="t.submitted ? 'btn-disabled' : 'btn-primary'"
                      :disabled="t.submitted"
                      @click="openEvalDialog(row, t)"
                    >
                      {{ t.real_name }} ({{ t.submitted ? '已评价' : '立即评价' }})
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="activeTab === 'submitted'" class="overflow-x-auto">
        <table class="table table-zebra w-full">
          <thead>
            <tr>
              <th>任务名称</th>
              <th>被评价人</th>
              <th>互评类型</th>
              <th>总分</th>
              <th>渠道</th>
              <th>评语</th>
              <th>提交时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in submittedList" :key="row.id">
              <td>{{ row.task?.title }}</td>
              <td>{{ row.target_user?.real_name }}</td>
              <td>{{ evalTypeText(row.eval_type) }}</td>
              <td class="font-bold">{{ row.total_score }}</td>
              <td>
                <span class="badge badge-sm" :class="row.source === 'hardware' ? 'badge-warning' : 'badge-primary'">
                  {{ row.source === 'hardware' ? '教室硬件终端' : '线上网页' }}
                </span>
              </td>
              <td>{{ row.comment }}</td>
              <td class="text-xs">{{ row.submitted_at }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="activeTab === 'received'" class="overflow-x-auto">
        <table class="table table-zebra w-full">
          <thead>
            <tr>
              <th>任务名称</th>
              <th>评价人</th>
              <th>得分</th>
              <th>来源</th>
              <th>评价反馈</th>
              <th>提交时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in receivedList" :key="row.id">
              <td>{{ row.task?.title }}</td>
              <td>{{ row.is_anonymous ? '匿名用户' : row.evaluator?.real_name }}</td>
              <td class="font-bold">{{ row.total_score }}</td>
              <td>
                <span class="badge badge-sm" :class="row.source === 'hardware' ? 'badge-warning' : 'badge-success'">
                  {{ row.source === 'hardware' ? '硬件终端' : '线上网页' }}
                </span>
              </td>
              <td>{{ row.comment }}</td>
              <td class="text-xs">{{ row.submitted_at }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': dialogVisible }">
      <div class="modal-box max-w-2xl">
        <h3 class="font-bold text-lg mb-3">填写教学评价问卷</h3>
        <div class="grid grid-cols-2 gap-2 bg-base-200 p-3 rounded-box text-sm mb-4">
          <div><span class="opacity-60">评价任务：</span>{{ currentTask?.title }}</div>
          <div><span class="opacity-60">被评价对象：</span>{{ currentTarget?.real_name }} ({{ currentTarget?.user_level }})</div>
          <div><span class="opacity-60">预计加权总分：</span><span class="badge badge-success">{{ previewScore }}</span></div>
          <div class="flex items-center gap-2">
            <span class="opacity-60">匿名提交：</span>
            <input v-model="form.is_anonymous" type="checkbox" class="toggle toggle-primary toggle-sm" />
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <div v-for="(ind, idx) in currentTask?.template?.indicators || []" :key="ind.id" class="flex flex-col gap-1">
            <div class="flex justify-between text-sm font-medium">
              <span>{{ idx + 1 }}. [{{ ind.dimension }}] {{ ind.title }}（权重 {{ (ind.weight * 100).toFixed(0) }}%）</span>
              <span class="badge badge-primary badge-outline">{{ form.scores[ind.id!] ?? 90 }} 分</span>
            </div>
            <input
              v-model.number="form.scores[ind.id!]"
              type="range"
              min="0"
              :max="ind.max_score || 100"
              class="range range-primary range-sm w-full"
            />
          </div>

          <fieldset class="fieldset">
            <legend class="fieldset-legend">综合文字评语</legend>
            <textarea v-model="form.comment" class="textarea textarea-bordered w-full" rows="3" placeholder="请输入客观建议或评语"></textarea>
          </fieldset>
        </div>

        <div class="modal-action">
          <button class="btn" @click="dialogVisible = false">取消</button>
          <button class="btn btn-primary" :disabled="submitting" @click="submitForm">
            <span v-if="submitting" class="loading loading-spinner loading-xs"></span>
            确认提交评价
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
import { evaluationApi } from '@/api/evaluation'
import type { EvalRecord, EvalTargetDTO, EvalTask } from '@/types/api'

const activeTab = ref('pending')
const myTasks = ref<EvalTask[]>([])
const submittedList = ref<EvalRecord[]>([])
const receivedList = ref<EvalRecord[]>([])

const dialogVisible = ref(false)
const submitting = ref(false)
const currentTask = ref<EvalTask | null>(null)
const currentTarget = ref<EvalTargetDTO | null>(null)

const form = reactive<{
  scores: Record<number, number>
  comment: string
  is_anonymous: boolean
}>({
  scores: {},
  comment: '',
  is_anonymous: false
})

const previewScore = computed(() => {
  const inds = currentTask.value?.template?.indicators || []
  if (inds.length === 0) return '0.00'
  let sum = 0
  let wSum = 0
  for (const ind of inds) {
    const val = form.scores[ind.id!] ?? 90
    const w = ind.weight || 1
    sum += val * w
    wSum += w
  }
  return wSum > 0 ? (sum / wSum).toFixed(2) : '0.00'
})

function stageText(s: string) {
  return ({ in_class: '随堂评价', midterm: '期中评价', final: '期末评价' } as Record<string, string>)[s] || s
}

function evalTypeText(t: string) {
  return (
    {
      student_to_teacher: '学生评教',
      teacher_to_student: '教师评学',
      peer_teacher: '同行评价',
      peer_student: '生生互评'
    } as Record<string, string>
  )[t] || t
}

function openEvalDialog(task: EvalTask, target: EvalTargetDTO) {
  currentTask.value = task
  currentTarget.value = target
  form.scores = {}
  for (const ind of task.template?.indicators || []) {
    if (ind.id) form.scores[ind.id] = 90
  }
  form.comment = ''
  form.is_anonymous = false
  dialogVisible.value = true
}

async function submitForm() {
  if (!currentTask.value || !currentTarget.value) return
  submitting.value = true
  try {
    const items = (currentTask.value.template?.indicators || []).map((ind) => ({
      indicator_id: ind.id!,
      score: form.scores[ind.id!] ?? 90
    }))
    await evaluationApi.submit({
      task_id: currentTask.value.id,
      target_user_id: currentTarget.value.user_id,
      items,
      comment: form.comment,
      is_anonymous: form.is_anonymous
    })
    toast.success('评价提交成功')
    dialogVisible.value = false
    await loadAll()
  } finally {
    submitting.value = false
  }
}

async function loadAll() {
  const [tasks, sub, rec] = await Promise.all([
    evaluationApi.myTasks(),
    evaluationApi.mySubmitted(),
    evaluationApi.myReceived()
  ])
  myTasks.value = tasks
  submittedList.value = sub
  receivedList.value = rec
}

onMounted(loadAll)
</script>
