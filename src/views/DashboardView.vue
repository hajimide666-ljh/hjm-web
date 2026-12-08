<template>
  <div class="flex flex-col gap-4">
    <div class="stats stats-vertical lg:stats-horizontal shadow bg-base-100 border border-base-300 w-full">
      <div class="stat">
        <div class="stat-title">累计评价总人次</div>
        <div class="stat-value text-primary">{{ overview.total_records }}</div>
      </div>
      <div class="stat">
        <div class="stat-title">全校综合平均分</div>
        <div class="stat-value text-success">{{ overview.average_score.toFixed(2) }}</div>
      </div>
      <div class="stat">
        <div class="stat-title">活跃评价任务</div>
        <div class="stat-value text-secondary">{{ overview.active_tasks }}</div>
      </div>
      <div class="stat">
        <div class="stat-title">在线硬件终端</div>
        <div class="stat-value text-accent">{{ overview.online_devices }}</div>
      </div>
    </div>

    <div class="card bg-base-100 shadow border border-base-300">
      <div class="card-body py-4">
        <div class="flex flex-wrap items-end gap-3">
          <fieldset class="fieldset">
            <legend class="fieldset-legend">课程筛选</legend>
            <select v-model="filters.course_id" class="select select-bordered select-sm w-48">
              <option value="">全部课程</option>
              <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.course_name }}</option>
            </select>
          </fieldset>
          <fieldset class="fieldset">
            <legend class="fieldset-legend">评价阶段</legend>
            <select v-model="filters.stage" class="select select-bordered select-sm w-36">
              <option value="">全部阶段</option>
              <option value="in_class">随堂评价</option>
              <option value="midterm">期中评价</option>
              <option value="final">期末评价</option>
            </select>
          </fieldset>
          <fieldset class="fieldset">
            <legend class="fieldset-legend">互评类型</legend>
            <select v-model="filters.eval_type" class="select select-bordered select-sm w-36">
              <option value="">全部类型</option>
              <option value="student_to_teacher">学生评教</option>
              <option value="teacher_to_student">教师评学</option>
              <option value="peer_teacher">同行评价</option>
              <option value="peer_student">生生互评</option>
            </select>
          </fieldset>
          <div class="flex gap-2 pb-1">
            <button class="btn btn-primary btn-sm" @click="loadData">查询刷新</button>
            <button v-if="canExport" class="btn btn-success btn-sm" :disabled="exporting" @click="handleExport">
              <span v-if="exporting" class="loading loading-spinner loading-xs"></span>
              导出 Excel 统计报表
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="card bg-base-100 shadow border border-base-300">
        <div class="card-body">
          <h3 class="card-title text-base">各课程评价平均分与参评人次（柱状图）</h3>
          <EChartBox :option="courseBarOption" :height="340" />
        </div>
      </div>
      <div class="card bg-base-100 shadow border border-base-300">
        <div class="card-body">
          <h3 class="card-title text-base">随堂 / 期中 / 期末各阶段均分对比（柱状图）</h3>
          <EChartBox :option="stageBarOption" :height="340" />
        </div>
      </div>
      <div class="card bg-base-100 shadow border border-base-300">
        <div class="card-body">
          <h3 class="card-title text-base">评价得分等级分布（饼图）</h3>
          <EChartBox :option="scorePieOption" :height="320" />
        </div>
      </div>
      <div class="card bg-base-100 shadow border border-base-300">
        <div class="card-body">
          <h3 class="card-title text-base">线上网页 vs 教室硬件终端占比（环形图）</h3>
          <EChartBox :option="sourcePieOption" :height="320" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
import EChartBox from '@/components/EChartBox.vue'
import { statsApi } from '@/api/stats'
import { courseApi } from '@/api/course'
import { useAuthStore } from '@/stores/auth'
import type { ChartStats, EduCourse, OverviewStats } from '@/types/api'

const auth = useAuthStore()
const canExport = computed(() => ['super_admin', 'college_admin', 'teacher'].includes(auth.roleCode))

const exporting = ref(false)
const courses = ref<EduCourse[]>([])
const filters = reactive<{ course_id: number | string; stage: string; eval_type: string }>({
  course_id: '',
  stage: '',
  eval_type: ''
})

const overview = ref<OverviewStats>({
  total_users: 0,
  total_courses: 0,
  active_tasks: 0,
  total_records: 0,
  web_records: 0,
  hardware_records: 0,
  online_devices: 0,
  average_score: 0
})

const charts = ref<ChartStats>({
  course_bar: [],
  stage_bar: [],
  score_distribution: [],
  source_pie: []
})

const courseBarOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['平均分', '参评人次'] },
  xAxis: { type: 'category', data: charts.value.course_bar.map((i) => i.course_name) },
  yAxis: [
    { type: 'value', name: '平均分', min: 0, max: 100 },
    { type: 'value', name: '人次', minInterval: 1 }
  ],
  series: [
    { name: '平均分', type: 'bar', data: charts.value.course_bar.map((i) => i.avg_score) },
    { name: '参评人次', type: 'bar', yAxisIndex: 1, data: charts.value.course_bar.map((i) => i.count) }
  ]
}))

const stageBarOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['阶段平均分', '评价数'] },
  xAxis: { type: 'category', data: charts.value.stage_bar.map((i) => i.label) },
  yAxis: [
    { type: 'value', name: '平均分', min: 0, max: 100 },
    { type: 'value', name: '数量', minInterval: 1 }
  ],
  series: [
    { name: '阶段平均分', type: 'bar', data: charts.value.stage_bar.map((i) => i.avg_score) },
    { name: '评价数', type: 'bar', yAxisIndex: 1, data: charts.value.stage_bar.map((i) => i.count) }
  ]
}))

const scorePieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{ name: '得分分布', type: 'pie', radius: '62%', data: charts.value.score_distribution }]
}))

const sourcePieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{ name: '评价渠道', type: 'pie', radius: ['42%', '68%'], data: charts.value.source_pie }]
}))

async function loadData() {
  const [ov, ch, cs] = await Promise.all([
    statsApi.overview(),
    statsApi.charts(filters),
    courseApi.listCourses()
  ])
  overview.value = ov
  charts.value = ch
  courses.value = cs
}

async function handleExport() {
  exporting.value = true
  try {
    const resp = await statsApi.exportExcel(filters)
    const blob = new Blob([resp.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'evaluation_report.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('Excel 报表导出成功')
  } finally {
    exporting.value = false
  }
}

onMounted(loadData)
</script>
