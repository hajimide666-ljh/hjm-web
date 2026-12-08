<template>
  <div class="card bg-base-100 shadow border border-base-300">
    <div class="card-body">
      <div role="tablist" class="tabs tabs-bordered mb-4">
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'timetable' }" @click="activeTab = 'timetable'">本周课程表</a>
        <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'courses' }" @click="activeTab = 'courses'">课程列表</a>
        <a v-if="auth.isAdmin" role="tab" class="tab" :class="{ 'tab-active': activeTab === 'schedules' }" @click="activeTab = 'schedules'">排课管理</a>
        <a v-if="auth.isAdmin" role="tab" class="tab" :class="{ 'tab-active': activeTab === 'enrollments' }" @click="activeTab = 'enrollments'">选课名单</a>
      </div>

      <div v-if="activeTab === 'timetable'" class="flex flex-col gap-3">
        <div class="flex items-center gap-3">
          <label class="label cursor-pointer gap-2">
            <input v-model="onlyMine" type="checkbox" class="toggle toggle-primary toggle-sm" @change="loadSchedules" />
            <span class="label-text">{{ onlyMine ? '仅看我的课表' : '全部排课' }}</span>
          </label>
          <button class="btn btn-primary btn-xs" @click="loadSchedules">刷新课表</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-bordered w-full">
            <thead>
              <tr>
                <th>节次</th>
                <th v-for="day in weekDays" :key="day.val">{{ day.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in timetableRows" :key="row.section">
                <td class="font-semibold whitespace-nowrap">{{ row.section }}</td>
                <td v-for="day in weekDays" :key="day.val">
                  <div v-if="row.days[day.val]?.length" class="flex flex-col gap-1">
                    <span v-for="s in row.days[day.val]" :key="s.id" class="badge badge-primary badge-soft badge-sm h-auto py-1">
                      {{ s.course?.course_name }} · {{ s.classroom }} ({{ s.teacher?.real_name }})
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="activeTab === 'courses'" class="flex flex-col gap-3">
        <div v-if="auth.isAdmin">
          <button class="btn btn-primary btn-sm" @click="openCourseDialog()">新增课程</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>课程编号</th>
                <th>课程名称</th>
                <th>主讲教师</th>
                <th>开课院系</th>
                <th>学期</th>
                <th>学分</th>
                <th v-if="auth.isAdmin">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in courses" :key="row.id">
                <td>{{ row.course_code }}</td>
                <td class="font-medium">{{ row.course_name }}</td>
                <td>{{ row.teacher?.real_name }}</td>
                <td>{{ row.department?.name }}</td>
                <td>{{ row.semester }}</td>
                <td>{{ row.credit }}</td>
                <td v-if="auth.isAdmin" class="flex gap-2">
                  <button class="btn btn-link btn-xs" @click="openCourseDialog(row)">编辑</button>
                  <button class="btn btn-link text-error btn-xs" @click="removeCourse(row.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="activeTab === 'schedules' && auth.isAdmin" class="flex flex-col gap-3">
        <div><button class="btn btn-primary btn-sm" @click="schedDialog = true">新增排课</button></div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>课程</th>
                <th>授课教师</th>
                <th>班级</th>
                <th>教室</th>
                <th>上课时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in allSchedules" :key="row.id">
                <td>{{ row.course?.course_name }}</td>
                <td>{{ row.teacher?.real_name }}</td>
                <td>{{ row.class_dept?.name }}</td>
                <td>{{ row.classroom }}</td>
                <td>周{{ row.day_of_week }} 第{{ row.start_section }}-{{ row.end_section }}节</td>
                <td><button class="btn btn-link text-error btn-xs" @click="removeSchedule(row.id)">删除</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="activeTab === 'enrollments' && auth.isAdmin" class="flex flex-col gap-3">
        <div class="flex flex-wrap gap-2 items-center">
          <select v-model="enrollForm.course_id" class="select select-bordered select-sm">
            <option :value="undefined">选择课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.course_name }}</option>
          </select>
          <select v-model="enrollForm.student_id" class="select select-bordered select-sm">
            <option :value="undefined">选择学生</option>
            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.real_name }}({{ s.username }})</option>
          </select>
          <button class="btn btn-primary btn-sm" @click="addEnrollment">添加选课</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>课程</th>
                <th>学生姓名</th>
                <th>学期</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in enrollments" :key="row.id">
                <td>{{ row.course?.course_name }}</td>
                <td>{{ row.student?.real_name }} ({{ row.student?.username }})</td>
                <td>{{ row.semester }}</td>
                <td><button class="btn btn-link text-error btn-xs" @click="removeEnrollment(row.id)">退选</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': courseDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">{{ courseForm.id ? '编辑课程' : '新增课程' }}</h3>
        <div class="flex flex-col gap-2">
          <input v-model="courseForm.course_code" class="input input-bordered w-full" placeholder="课程编码" />
          <input v-model="courseForm.course_name" class="input input-bordered w-full" placeholder="课程名称" />
          <select v-model="courseForm.teacher_id" class="select select-bordered w-full">
            <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.real_name }}({{ t.user_level }})</option>
          </select>
          <select v-model="courseForm.dept_id" class="select select-bordered w-full">
            <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
          <input v-model="courseForm.semester" class="input input-bordered w-full" placeholder="学期" />
          <input v-model.number="courseForm.credit" type="number" step="0.5" class="input input-bordered w-full" placeholder="学分" />
        </div>
        <div class="modal-action">
          <button class="btn" @click="courseDialog = false">取消</button>
          <button class="btn btn-primary" @click="saveCourse">保存</button>
        </div>
      </div>
    </dialog>

    <dialog class="modal" :class="{ 'modal-open': schedDialog }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">新增排课</h3>
        <div class="flex flex-col gap-2">
          <select v-model="schedForm.course_id" class="select select-bordered w-full">
            <option :value="undefined">选择课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.course_name }}</option>
          </select>
          <select v-model="schedForm.teacher_id" class="select select-bordered w-full">
            <option :value="undefined">授课教师</option>
            <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.real_name }}</option>
          </select>
          <select v-model="schedForm.class_dept_id" class="select select-bordered w-full">
            <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
          <input v-model="schedForm.classroom" class="input input-bordered w-full" placeholder="教室如 信工楼A301" />
          <select v-model="schedForm.day_of_week" class="select select-bordered w-full">
            <option v-for="d in weekDays" :key="d.val" :value="d.val">{{ d.label }}</option>
          </select>
          <div class="grid grid-cols-2 gap-2">
            <input v-model.number="schedForm.start_section" type="number" min="1" max="12" class="input input-bordered" placeholder="开始节次" />
            <input v-model.number="schedForm.end_section" type="number" min="1" max="12" class="input input-bordered" placeholder="结束节次" />
          </div>
          <input v-model="schedForm.semester" class="input input-bordered w-full" placeholder="学期" />
        </div>
        <div class="modal-action">
          <button class="btn" @click="schedDialog = false">取消</button>
          <button class="btn btn-primary" @click="saveSchedule">保存</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
import { courseApi } from '@/api/course'
import { userApi } from '@/api/user'
import { useAuthStore } from '@/stores/auth'
import type { EduCourse, EduCourseEnrollment, EduCourseSchedule, SysDepartment, SysUser } from '@/types/api'

const auth = useAuthStore()
const activeTab = ref('timetable')
const onlyMine = ref(true)

const weekDays = [
  { val: 1, label: '周一' },
  { val: 2, label: '周二' },
  { val: 3, label: '周三' },
  { val: 4, label: '周四' },
  { val: 5, label: '周五' },
  { val: 6, label: '周六' },
  { val: 7, label: '周日' }
]

const schedules = ref<EduCourseSchedule[]>([])
const allSchedules = ref<EduCourseSchedule[]>([])
const courses = ref<EduCourse[]>([])
const enrollments = ref<EduCourseEnrollment[]>([])
const departments = ref<SysDepartment[]>([])
const allUsers = ref<SysUser[]>([])

const teachers = computed(() => allUsers.value.filter((u) => u.role?.code === 'teacher'))
const students = computed(() => allUsers.value.filter((u) => u.role?.code === 'student'))

const timetableRows = computed(() => {
  const slots = [
    { label: '第1-2节', start: 1, end: 2 },
    { label: '第3-4节', start: 3, end: 4 },
    { label: '第5-6节', start: 5, end: 6 },
    { label: '第7-8节', start: 7, end: 8 },
    { label: '第9-10节', start: 9, end: 10 }
  ]
  return slots.map((slot) => {
    const days: Record<number, EduCourseSchedule[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] }
    for (const s of schedules.value) {
      if (s.start_section <= slot.end && s.end_section >= slot.start) {
        days[s.day_of_week]?.push(s)
      }
    }
    return { section: slot.label, days }
  })
})

const courseDialog = ref(false)
const courseForm = reactive<any>({
  id: 0,
  course_code: '',
  course_name: '',
  teacher_id: undefined,
  dept_id: 2,
  semester: '2026-2027-1',
  credit: 3.0,
  course_type: 'required'
})

const schedDialog = ref(false)
const schedForm = reactive<any>({
  course_id: undefined,
  teacher_id: undefined,
  class_dept_id: 4,
  classroom: '信工楼A301',
  day_of_week: 1,
  start_section: 1,
  end_section: 2,
  semester: '2026-2027-1'
})

const enrollForm = reactive<{ course_id?: number; student_id?: number; semester: string }>({
  course_id: undefined,
  student_id: undefined,
  semester: '2026-2027-1'
})

async function loadSchedules() {
  schedules.value = await courseApi.listSchedules({ mine: onlyMine.value })
  if (auth.isAdmin) {
    allSchedules.value = await courseApi.listSchedules()
  }
}

async function loadAll() {
  courses.value = await courseApi.listCourses()
  await loadSchedules()
  if (auth.isAdmin) {
    const [depts, userRes, enrolls] = await Promise.all([
      userApi.listDepartments(),
      userApi.listUsers({ page: 1, page_size: 200 }),
      courseApi.listEnrollments()
    ])
    departments.value = depts
    allUsers.value = userRes.list
    enrollments.value = enrolls
  }
}

function openCourseDialog(row?: EduCourse) {
  if (row) {
    Object.assign(courseForm, row)
  } else {
    Object.assign(courseForm, {
      id: 0,
      course_code: '',
      course_name: '',
      teacher_id: teachers.value[0]?.id,
      dept_id: 2,
      semester: '2026-2027-1',
      credit: 3.0,
      course_type: 'required'
    })
  }
  courseDialog.value = true
}

async function saveCourse() {
  if (courseForm.id) {
    await courseApi.updateCourse(courseForm.id, courseForm)
  } else {
    await courseApi.createCourse(courseForm)
  }
  toast.success('课程保存成功')
  courseDialog.value = false
  await loadAll()
}

async function removeCourse(id: number) {
  await courseApi.deleteCourse(id)
  toast.success('已删除课程')
  await loadAll()
}

async function saveSchedule() {
  await courseApi.createSchedule(schedForm)
  toast.success('排课成功')
  schedDialog.value = false
  await loadSchedules()
}

async function removeSchedule(id: number) {
  await courseApi.deleteSchedule(id)
  toast.success('已删除排课')
  await loadSchedules()
}

async function addEnrollment() {
  if (!enrollForm.course_id || !enrollForm.student_id) {
    toast.warning('请选择课程和学生')
    return
  }
  await courseApi.createEnrollment({
    course_id: enrollForm.course_id,
    student_id: enrollForm.student_id,
    semester: enrollForm.semester
  })
  toast.success('选课添加成功')
  enrollments.value = await courseApi.listEnrollments()
}

async function removeEnrollment(id: number) {
  await courseApi.deleteEnrollment(id)
  toast.success('退选成功')
  enrollments.value = await courseApi.listEnrollments()
}

onMounted(loadAll)
</script>
