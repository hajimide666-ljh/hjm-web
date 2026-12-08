<template>
  <el-space direction="vertical" fill :size="16">
    <el-row :gutter="16">
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <el-statistic title="累计评价总人次" :value="overview.total_records" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <el-statistic title="全校综合平均分" :value="overview.average_score" :precision="2" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <el-statistic title="活跃评价任务" :value="overview.active_tasks" />
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <el-statistic title="在线硬件终端" :value="overview.online_devices" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <el-form :inline="true" :model="filters">
        <el-form-item label="课程筛选">
          <el-select v-model="filters.course_id" placeholder="全部课程" clearable>
            <el-option v-for="c in courses" :key="c.id" :label="c.course_name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价阶段">
          <el-select v-model="filters.stage" placeholder="全部阶段" clearable>
            <el-option label="随堂评价" value="in_class" />
            <el-option label="期中评价" value="midterm" />
            <el-option label="期末评价" value="final" />
          </el-select>
        </el-form-item>
        <el-form-item label="互评类型">
          <el-select v-model="filters.eval_type" placeholder="全部类型" clearable>
            <el-option label="学生评教" value="student_to_teacher" />
            <el-option label="教师评学" value="teacher_to_student" />
            <el-option label="同行评价" value="peer_teacher" />
            <el-option label="生生互评" value="peer_student" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询刷新</el-button>
          <el-button v-if="canExport" type="success" :loading="exporting" @click="handleExport">
            导出 Excel 统计报表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" header="各课程评价平均分与参评人次（柱状图）">
          <EChartBox :option="courseBarOption" :height="340" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" header="随堂 / 期中 / 期末各阶段均分对比（柱状图）">
          <EChartBox :option="stageBarOption" :height="340" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" header="评价得分等级分布（饼图）">
          <EChartBox :option="scorePieOption" :height="320" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" header="线上网页 vs 教室硬件终端占比（环形图）">
          <EChartBox :option="sourcePieOption" :height="320" />
        </el-card>
      </el-col>
    </el-row>
  </el-space>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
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
  xAxis: {
    type: 'category',
    data: charts.value.course_bar.map((i) => i.course_name)
  },
  yAxis: [
    { type: 'value', name: '平均分', min: 0, max: 100 },
    { type: 'value', name: '人次', minInterval: 1 }
  ],
  series: [
    {
      name: '平均分',
      type: 'bar',
      data: charts.value.course_bar.map((i) => i.avg_score)
    },
    {
      name: '参评人次',
      type: 'bar',
      yAxisIndex: 1,
      data: charts.value.course_bar.map((i) => i.count)
    }
  ]
}))

const stageBarOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['阶段平均分', '评价数'] },
  xAxis: {
    type: 'category',
    data: charts.value.stage_bar.map((i) => i.label)
  },
  yAxis: [
    { type: 'value', name: '平均分', min: 0, max: 100 },
    { type: 'value', name: '数量', minInterval: 1 }
  ],
  series: [
    {
      name: '阶段平均分',
      type: 'bar',
      data: charts.value.stage_bar.map((i) => i.avg_score)
    },
    {
      name: '评价数',
      type: 'bar',
      yAxisIndex: 1,
      data: charts.value.stage_bar.map((i) => i.count)
    }
  ]
}))

const scorePieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [
    {
      name: '得分分布',
      type: 'pie',
      radius: '62%',
      data: charts.value.score_distribution
    }
  ]
}))

const sourcePieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [
    {
      name: '评价渠道',
      type: 'pie',
      radius: ['42%', '68%'],
      data: charts.value.source_pie
    }
  ]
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
    ElMessage.success('Excel 报表导出成功')
  } finally {
    exporting.value = false
  }
}

onMounted(loadData)
</script>
