<template>
  <el-card shadow="never">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="评价任务管理" name="tasks">
        <el-button type="primary" @click="taskDialog = true">发布评价任务</el-button>
        <el-divider />
        <el-table :data="tasks" border stripe>
          <el-table-column prop="title" label="任务标题" min-width="200" />
          <el-table-column label="关联课程" min-width="150">
            <template #default="{ row }">{{ row.course?.course_name }}</template>
          </el-table-column>
          <el-table-column label="阶段" width="100">
            <template #default="{ row }"><el-tag>{{ row.stage }}</el-tag></template>
          </el-table-column>
          <el-table-column label="互评类型" width="140">
            <template #default="{ row }"><el-tag type="success">{{ row.eval_type }}</el-tag></template>
          </el-table-column>
          <el-table-column label="通道" width="140">
            <template #default="{ row }">
              <el-space>
                <el-tag v-if="row.allow_online" size="small">线上</el-tag>
                <el-tag v-if="row.allow_hardware" size="small" type="warning">硬件</el-tag>
              </el-space>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'info'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button v-if="row.status !== 'active'" link type="success" @click="setStatus(row.id, 'active')">发布</el-button>
              <el-button v-if="row.status === 'active'" link type="warning" @click="setStatus(row.id, 'closed')">关闭</el-button>
              <el-button link type="danger" @click="removeTask(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="问卷模板与指标" name="templates">
        <el-button type="primary" @click="openTplDialog">新增问卷模板</el-button>
        <el-divider />
        <el-table :data="templates" border stripe>
          <el-table-column prop="name" label="模板名称" min-width="200" />
          <el-table-column prop="stage" label="阶段" width="100" />
          <el-table-column prop="eval_type" label="互评类型" width="150" />
          <el-table-column label="指标数" width="90">
            <template #default="{ row }">{{ row.indicators?.length || 0 }}</template>
          </el-table-column>
          <el-table-column prop="description" label="说明" min-width="200" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="danger" @click="removeTpl(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="taskDialog" title="发布评价任务" width="560px">
      <el-form :model="taskForm" label-width="100px">
        <el-form-item label="任务标题"><el-input v-model="taskForm.title" /></el-form-item>
        <el-form-item label="关联课程">
          <el-select v-model="taskForm.course_id">
            <el-option v-for="c in courses" :key="c.id" :label="c.course_name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="问卷模板">
          <el-select v-model="taskForm.template_id">
            <el-option v-for="t in templates" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价阶段">
          <el-select v-model="taskForm.stage">
            <el-option label="随堂评价" value="in_class" />
            <el-option label="期中评价" value="midterm" />
            <el-option label="期末评价" value="final" />
          </el-select>
        </el-form-item>
        <el-form-item label="互评类型">
          <el-select v-model="taskForm.eval_type">
            <el-option label="学生评教" value="student_to_teacher" />
            <el-option label="教师评学" value="teacher_to_student" />
            <el-option label="同行评价" value="peer_teacher" />
            <el-option label="生生互评" value="peer_student" />
          </el-select>
        </el-form-item>
        <el-form-item label="允许线上网页"><el-switch v-model="taskForm.allow_online" /></el-form-item>
        <el-form-item label="允许硬件终端"><el-switch v-model="taskForm.allow_hardware" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskDialog = false">取消</el-button>
        <el-button type="primary" @click="saveTask">发布</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="tplDialog" title="新增问卷模板" width="660px">
      <el-form :model="tplForm" label-width="90px">
        <el-form-item label="模板名称"><el-input v-model="tplForm.name" /></el-form-item>
        <el-form-item label="评价阶段">
          <el-select v-model="tplForm.stage">
            <el-option label="随堂评价" value="in_class" />
            <el-option label="期中评价" value="midterm" />
            <el-option label="期末评价" value="final" />
          </el-select>
        </el-form-item>
        <el-form-item label="互评类型">
          <el-select v-model="tplForm.eval_type">
            <el-option label="学生评教" value="student_to_teacher" />
            <el-option label="教师评学" value="teacher_to_student" />
            <el-option label="同行评价" value="peer_teacher" />
            <el-option label="生生互评" value="peer_student" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明"><el-input v-model="tplForm.description" /></el-form-item>
        <el-divider content-position="left">指标明细</el-divider>
        <el-space v-for="(ind, idx) in tplForm.indicators" :key="idx" align="center">
          <el-input v-model="ind.dimension" placeholder="维度" />
          <el-input v-model="ind.title" placeholder="指标描述" />
          <el-input-number v-model="ind.weight" :min="0.1" :max="1" :step="0.1" />
          <el-button type="danger" link @click="tplForm.indicators.splice(idx, 1)">删除</el-button>
        </el-space>
        <el-divider />
        <el-button size="small" @click="addIndicator">添加指标行</el-button>
      </el-form>
      <template #footer>
        <el-button @click="tplDialog = false">取消</el-button>
        <el-button type="primary" @click="saveTpl">保存模板</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { evaluationApi } from '@/api/evaluation'
import { courseApi } from '@/api/course'
import type { EduCourse, EvalTask, EvalTemplate } from '@/types/api'

const activeTab = ref('tasks')
const tasks = ref<EvalTask[]>([])
const templates = ref<EvalTemplate[]>([])
const courses = ref<EduCourse[]>([])

const taskDialog = ref(false)
const taskForm = reactive<any>({
  title: '',
  course_id: undefined,
  template_id: undefined,
  stage: 'in_class',
  eval_type: 'student_to_teacher',
  allow_online: true,
  allow_hardware: true
})

const tplDialog = ref(false)
const tplForm = reactive<any>({
  name: '',
  stage: 'in_class',
  eval_type: 'student_to_teacher',
  description: '',
  indicators: [{ dimension: '教学内容', title: '授课重点突出', weight: 0.5, max_score: 100 }]
})

async function loadAll() {
  const [tks, tpls, cs] = await Promise.all([
    evaluationApi.listTasks(),
    evaluationApi.listTemplates(),
    courseApi.listCourses()
  ])
  tasks.value = tks
  templates.value = tpls
  courses.value = cs
}

async function saveTask() {
  const now = new Date()
  const end = new Date(now.getTime() + 30 * 24 * 3600 * 1000)
  await evaluationApi.createTask({
    ...taskForm,
    start_time: now.toISOString(),
    end_time: end.toISOString(),
    status: 'active'
  })
  ElMessage.success('评价任务发布成功')
  taskDialog.value = false
  await loadAll()
}

async function setStatus(id: number, status: string) {
  await evaluationApi.updateTaskStatus(id, status)
  ElMessage.success('任务状态已更新')
  await loadAll()
}

async function removeTask(id: number) {
  await evaluationApi.deleteTask(id)
  ElMessage.success('删除成功')
  await loadAll()
}

function openTplDialog() {
  tplForm.name = ''
  tplForm.description = ''
  tplForm.indicators = [{ dimension: '教学态度', title: '备课充分、课堂秩序良好', weight: 1, max_score: 100 }]
  tplDialog.value = true
}

function addIndicator() {
  tplForm.indicators.push({ dimension: '课堂互动', title: '积极引导提问', weight: 0.5, max_score: 100 })
}

async function saveTpl() {
  await evaluationApi.createTemplate(tplForm)
  ElMessage.success('模板创建成功')
  tplDialog.value = false
  await loadAll()
}

async function removeTpl(id: number) {
  await evaluationApi.deleteTemplate(id)
  ElMessage.success('删除成功')
  await loadAll()
}

onMounted(loadAll)
</script>
