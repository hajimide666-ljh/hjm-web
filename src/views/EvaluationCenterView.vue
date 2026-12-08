<template>
  <el-card shadow="never">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="待评任务与互评" name="pending">
        <el-alert
          title="系统已开启双重防重复提交机制（业务层前置校验 + 数据库联合唯一索引约束），每个评价对象仅可评价一次。"
          type="info"
          :closable="false"
          show-icon
        />
        <el-divider />
        <el-table :data="myTasks" border stripe>
          <el-table-column prop="title" label="评价任务" min-width="220" />
          <el-table-column label="关联课程" min-width="160">
            <template #default="{ row }">{{ row.course?.course_name }}</template>
          </el-table-column>
          <el-table-column label="评价阶段" width="110">
            <template #default="{ row }">
              <el-tag>{{ stageText(row.stage) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="互评类型" width="120">
            <template #default="{ row }">
              <el-tag type="success">{{ evalTypeText(row.eval_type) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="可评价对象及状态" min-width="260">
            <template #default="{ row }">
              <el-space wrap>
                <el-button
                  v-for="t in row.targets || []"
                  :key="t.user_id"
                  size="small"
                  :type="t.submitted ? 'info' : 'primary'"
                  :disabled="t.submitted"
                  @click="openEvalDialog(row, t)"
                >
                  {{ t.real_name }} ({{ t.submitted ? '已评价' : '立即评价' }})
                </el-button>
              </el-space>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="我提交的评价" name="submitted">
        <el-table :data="submittedList" border stripe>
          <el-table-column label="任务名称" min-width="200">
            <template #default="{ row }">{{ row.task?.title }}</template>
          </el-table-column>
          <el-table-column label="被评价人" width="120">
            <template #default="{ row }">{{ row.target_user?.real_name }}</template>
          </el-table-column>
          <el-table-column label="互评类型" width="110">
            <template #default="{ row }">{{ evalTypeText(row.eval_type) }}</template>
          </el-table-column>
          <el-table-column prop="total_score" label="总分" width="90" />
          <el-table-column label="渠道" width="110">
            <template #default="{ row }">
              <el-tag :type="row.source === 'hardware' ? 'warning' : 'primary'">
                {{ row.source === 'hardware' ? '教室硬件终端' : '线上网页' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="comment" label="评语" min-width="180" />
          <el-table-column prop="submitted_at" label="提交时间" width="180" />
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="我收到的评价" name="received">
        <el-table :data="receivedList" border stripe>
          <el-table-column label="任务名称" min-width="200">
            <template #default="{ row }">{{ row.task?.title }}</template>
          </el-table-column>
          <el-table-column label="评价人" width="120">
            <template #default="{ row }">{{ row.is_anonymous ? '匿名用户' : row.evaluator?.real_name }}</template>
          </el-table-column>
          <el-table-column prop="total_score" label="得分" width="90" />
          <el-table-column label="来源" width="110">
            <template #default="{ row }">
              <el-tag :type="row.source === 'hardware' ? 'warning' : 'success'">
                {{ row.source === 'hardware' ? '硬件终端' : '线上网页' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="comment" label="评价反馈" min-width="200" />
          <el-table-column prop="submitted_at" label="提交时间" width="180" />
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dialogVisible" title="填写教学评价问卷" width="640px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="评价任务">{{ currentTask?.title }}</el-descriptions-item>
        <el-descriptions-item label="被评价对象">{{ currentTarget?.real_name }} ({{ currentTarget?.user_level }})</el-descriptions-item>
        <el-descriptions-item label="预计加权总分">
          <el-tag type="success">{{ previewScore }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="匿名提交">
          <el-switch v-model="form.is_anonymous" active-text="匿名" inactive-text="实名" />
        </el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">指标打分</el-divider>
      <el-form label-position="top">
        <el-form-item
          v-for="(ind, idx) in currentTask?.template?.indicators || []"
          :key="ind.id"
          :label="`${idx + 1}. [${ind.dimension}] ${ind.title}（权重 ${(ind.weight * 100).toFixed(0)}%）`"
        >
          <el-slider v-model="form.scores[ind.id!]" :min="0" :max="ind.max_score || 100" show-input />
        </el-form-item>
        <el-form-item label="综合文字评语">
          <el-input v-model="form.comment" type="textarea" :rows="3" placeholder="请输入客观建议或评语" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">确认提交评价</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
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
    ElMessage.success('评价提交成功')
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
