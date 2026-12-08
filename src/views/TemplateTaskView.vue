<template>
  <div class="card bg-base-100 shadow border border-base-300">
    <div class="card-body">
      <div role="tablist" class="tabs tabs-bordered mb-4">
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'tasks' }" @click="activeTab = 'tasks'">评价任务管理</a>
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'templates' }" @click="activeTab = 'templates'">问卷模板与指标</a>
      </div>

      <div v-if="activeTab === 'tasks'" class="flex flex-col gap-3">
        <div><button class="btn btn-primary btn-sm" @click="taskDialog = true">发布评价任务</button></div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>任务标题</th>
                <th>关联课程</th>
                <th>阶段</th>
                <th>互评类型</th>
                <th>通道</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tasks" :key="row.id">
                <td class="font-medium">{{ row.title }}</td>
                <td>{{ row.course?.course_name }}</td>
                <td><span class="badge badge-outline badge-sm">{{ row.stage }}</span></td>
                <td><span class="badge badge-success badge-outline badge-sm">{{ row.eval_type }}</span></td>
                <td>
                  <div class="flex gap-1">
                    <span v-if="row.allow_online" class="badge badge-primary badge-xs">线上</span>
                    <span v-if="row.allow_hardware" class="badge badge-warning badge-xs">硬件</span>
                  </div>
                </td>
                <td>
                  <span class="badge badge-sm" :class="row.status === 'active' ? 'badge-success' : 'badge-ghost'">
                    {{ row.status }}
                  </span>
                </td>
                <td class="flex gap-2">
                  <button v-if="row.status !== 'active'" class="btn btn-link text-success btn-xs" @click="setStatus(row.id, 'active')">发布</button>
                  <button v-if="row.status === 'active'" class="btn btn-link text-warning btn-xs" @click="setStatus(row.id, 'closed')">关闭</button>
                  <button class="btn btn-link text-error btn-xs" @click="removeTask(row.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="activeTab === 'templates'" class="flex flex-col gap-3">
        <div><button class="btn btn-primary btn-sm" @click="openTplDialog">新增问卷模板</button></div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>模板名称</th>
                <th>阶段</th>
                <th>互评类型</th>
                <th>指标数</th>
                <th>说明</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in templates" :key="row.id">
                <td class="font-medium">{{ row.name }}</td>
                <td>{{ row.stage }}</td>
                <td>{{ row.eval_type }}</td>
                <td>{{ row.indicators?.length || 0 }}</td>
                <td>{{ row.description }}</td>
                <td><button class="btn btn-link text-error btn-xs" @click="removeTpl(row.id)">删除</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': taskDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">发布评价任务</h3>
        <div class="flex flex-col gap-2">
          <input v-model="taskForm.title" class="input input-bordered w-full" placeholder="任务标题" />
          <select v-model="taskForm.course_id" class="select select-bordered w-full">
            <option :value="undefined">选择关联课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.course_name }}</option>
          </select>
          <select v-model="taskForm.template_id" class="select select-bordered w-full">
            <option :value="undefined">选择问卷模板</option>
            <option v-for="t in templates" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
          <select v-model="taskForm.stage" class="select select-bordered w-full">
            <option value="in_class">随堂评价</option>
            <option value="midterm">期中评价</option>
            <option value="final">期末评价</option>
          </select>
          <select v-model="taskForm.eval_type" class="select select-bordered w-full">
            <option value="student_to_teacher">学生评教</option>
            <option value="teacher_to_student">教师评学</option>
            <option value="peer_teacher">同行评价</option>
            <option value="peer_student">生生互评</option>
          </select>
          <div class="flex gap-6 py-1">
            <label class="label cursor-pointer gap-2">
              <input v-model="taskForm.allow_online" type="checkbox" class="toggle toggle-primary toggle-sm" />
              <span class="label-text">允许线上网页</span>
            </label>
            <label class="label cursor-pointer gap-2">
              <input v-model="taskForm.allow_hardware" type="checkbox" class="toggle toggle-warning toggle-sm" />
              <span class="label-text">允许硬件终端</span>
            </label>
          </div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="taskDialog = false">取消</button>
          <button class="btn btn-primary" @click="saveTask">发布</button>
        </div>
      </div>
    </dialog>

    <dialog class="modal" :class="{ 'modal-open': tplDialog }">
      <div class="modal-box max-w-2xl">
        <h3 class="font-bold text-lg mb-3">新增问卷模板</h3>
        <div class="flex flex-col gap-2">
          <input v-model="tplForm.name" class="input input-bordered w-full" placeholder="模板名称" />
          <div class="grid grid-cols-2 gap-2">
            <select v-model="tplForm.stage" class="select select-bordered">
              <option value="in_class">随堂评价</option>
              <option value="midterm">期中评价</option>
              <option value="final">期末评价</option>
            </select>
            <select v-model="tplForm.eval_type" class="select select-bordered">
              <option value="student_to_teacher">学生评教</option>
              <option value="teacher_to_student">教师评学</option>
              <option value="peer_teacher">同行评价</option>
              <option value="peer_student">生生互评</option>
            </select>
          </div>
          <input v-model="tplForm.description" class="input input-bordered w-full" placeholder="模板说明" />

          <div class="divider text-xs">指标明细</div>
          <div v-for="(ind, idx) in tplForm.indicators" :key="idx" class="flex gap-2 items-center">
            <input v-model="ind.dimension" class="input input-bordered input-sm w-28" placeholder="维度" />
            <input v-model="ind.title" class="input input-bordered input-sm flex-1" placeholder="指标描述" />
            <input v-model.number="ind.weight" type="number" step="0.1" min="0.1" max="1" class="input input-bordered input-sm w-20" />
            <button class="btn btn-ghost btn-xs text-error" @click="tplForm.indicators.splice(idx, 1)">删除</button>
          </div>
          <div><button class="btn btn-outline btn-xs mt-1" @click="addIndicator">添加指标行</button></div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="tplDialog = false">取消</button>
          <button class="btn btn-primary" @click="saveTpl">保存模板</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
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
  toast.success('评价任务发布成功')
  taskDialog.value = false
  await loadAll()
}

async function setStatus(id: number, status: string) {
  await evaluationApi.updateTaskStatus(id, status)
  toast.success('任务状态已更新')
  await loadAll()
}

async function removeTask(id: number) {
  await evaluationApi.deleteTask(id)
  toast.success('删除成功')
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
  toast.success('模板创建成功')
  tplDialog.value = false
  await loadAll()
}

async function removeTpl(id: number) {
  await evaluationApi.deleteTemplate(id)
  toast.success('删除成功')
  await loadAll()
}

onMounted(loadAll)
</script>
