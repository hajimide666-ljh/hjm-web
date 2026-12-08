<template>
  <el-card shadow="never">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="本周课程表" name="timetable">
        <el-space>
          <el-switch v-model="onlyMine" active-text="仅看我的课表" inactive-text="全部排课" @change="loadSchedules" />
          <el-button type="primary" size="small" @click="loadSchedules">刷新课表</el-button>
        </el-space>
        <el-divider />
        <el-table :data="timetableRows" border stripe>
          <el-table-column prop="section" label="节次" width="90" />
          <el-table-column v-for="day in weekDays" :key="day.val" :label="day.label" min-width="150">
            <template #default="{ row }">
              <el-space v-if="row.days[day.val]?.length" direction="vertical" alignment="flex-start" :size="4">
                <el-tag v-for="s in row.days[day.val]" :key="s.id" type="primary" effect="light">
                  {{ s.course?.course_name }} · {{ s.classroom }} ({{ s.teacher?.real_name }})
                </el-tag>
              </el-space>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="课程列表" name="courses">
        <el-button v-if="auth.isAdmin" type="primary" @click="openCourseDialog()">新增课程</el-button>
        <el-divider v-if="auth.isAdmin" />
        <el-table :data="courses" border stripe>
          <el-table-column prop="course_code" label="课程编号" width="110" />
          <el-table-column prop="course_name" label="课程名称" min-width="180" />
          <el-table-column label="主讲教师" width="120">
            <template #default="{ row }">{{ row.teacher?.real_name }}</template>
          </el-table-column>
          <el-table-column label="开课院系" width="180">
            <template #default="{ row }">{{ row.department?.name }}</template>
          </el-table-column>
          <el-table-column prop="semester" label="学期" width="120" />
          <el-table-column prop="credit" label="学分" width="80" />
          <el-table-column v-if="auth.isAdmin" label="操作" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="openCourseDialog(row)">编辑</el-button>
              <el-button link type="danger" @click="removeCourse(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane v-if="auth.isAdmin" label="排课管理" name="schedules">
        <el-button type="primary" @click="schedDialog = true">新增排课</el-button>
        <el-divider />
        <el-table :data="allSchedules" border stripe>
          <el-table-column label="课程" min-width="160">
            <template #default="{ row }">{{ row.course?.course_name }}</template>
          </el-table-column>
          <el-table-column label="授课教师" width="110">
            <template #default="{ row }">{{ row.teacher?.real_name }}</template>
          </el-table-column>
          <el-table-column label="班级" width="140">
            <template #default="{ row }">{{ row.class_dept?.name }}</template>
          </el-table-column>
          <el-table-column prop="classroom" label="教室" width="120" />
          <el-table-column label="上课时间" width="160">
            <template #default="{ row }">周{{ row.day_of_week }} 第{{ row.start_section }}-{{ row.end_section }}节</template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="danger" @click="removeSchedule(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane v-if="auth.isAdmin" label="选课名单" name="enrollments">
        <el-form :inline="true" :model="enrollForm">
          <el-form-item label="课程">
            <el-select v-model="enrollForm.course_id" placeholder="选择课程">
              <el-option v-for="c in courses" :key="c.id" :label="c.course_name" :value="c.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="学生">
            <el-select v-model="enrollForm.student_id" placeholder="选择学生">
              <el-option v-for="s in students" :key="s.id" :label="`${s.real_name}(${s.username})`" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addEnrollment">添加选课</el-button>
          </el-form-item>
        </el-form>
        <el-table :data="enrollments" border stripe>
          <el-table-column label="课程" min-width="180">
            <template #default="{ row }">{{ row.course?.course_name }}</template>
          </el-table-column>
          <el-table-column label="学生姓名" width="140">
            <template #default="{ row }">{{ row.student?.real_name }} ({{ row.student?.username }})</template>
          </el-table-column>
          <el-table-column prop="semester" label="学期" width="130" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="danger" @click="removeEnrollment(row.id)">退选</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="courseDialog" :title="courseForm.id ? '编辑课程' : '新增课程'" width="520px">
      <el-form :model="courseForm" label-width="90px">
        <el-form-item label="课程编码"><el-input v-model="courseForm.course_code" /></el-form-item>
        <el-form-item label="课程名称"><el-input v-model="courseForm.course_name" /></el-form-item>
        <el-form-item label="主讲教师">
          <el-select v-model="courseForm.teacher_id">
            <el-option v-for="t in teachers" :key="t.id" :label="`${t.real_name}(${t.user_level})`" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="开课院系">
          <el-select v-model="courseForm.dept_id">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="学期"><el-input v-model="courseForm.semester" /></el-form-item>
        <el-form-item label="学分"><el-input-number v-model="courseForm.credit" :min="0.5" :max="10" :step="0.5" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="courseDialog = false">取消</el-button>
        <el-button type="primary" @click="saveCourse">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="schedDialog" title="新增排课" width="520px">
      <el-form :model="schedForm" label-width="90px">
        <el-form-item label="课程">
          <el-select v-model="schedForm.course_id">
            <el-option v-for="c in courses" :key="c.id" :label="c.course_name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="授课教师">
          <el-select v-model="schedForm.teacher_id">
            <el-option v-for="t in teachers" :key="t.id" :label="t.real_name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="上课班级">
          <el-select v-model="schedForm.class_dept_id">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="教室"><el-input v-model="schedForm.classroom" placeholder="如 信工楼A301" /></el-form-item>
        <el-form-item label="星期">
          <el-select v-model="schedForm.day_of_week">
            <el-option v-for="d in weekDays" :key="d.val" :label="d.label" :value="d.val" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始节次"><el-input-number v-model="schedForm.start_section" :min="1" :max="12" /></el-form-item>
        <el-form-item label="结束节次"><el-input-number v-model="schedForm.end_section" :min="1" :max="12" /></el-form-item>
        <el-form-item label="学期"><el-input v-model="schedForm.semester" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="schedDialog = false">取消</el-button>
        <el-button type="primary" @click="saveSchedule">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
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
  ElMessage.success('课程保存成功')
  courseDialog.value = false
  await loadAll()
}

async function removeCourse(id: number) {
  await courseApi.deleteCourse(id)
  ElMessage.success('已删除课程')
  await loadAll()
}

async function saveSchedule() {
  await courseApi.createSchedule(schedForm)
  ElMessage.success('排课成功')
  schedDialog.value = false
  await loadSchedules()
}

async function removeSchedule(id: number) {
  await courseApi.deleteSchedule(id)
  ElMessage.success('已删除排课')
  await loadSchedules()
}

async function addEnrollment() {
  if (!enrollForm.course_id || !enrollForm.student_id) {
    ElMessage.warning('请选择课程和学生')
    return
  }
  await courseApi.createEnrollment({
    course_id: enrollForm.course_id,
    student_id: enrollForm.student_id,
    semester: enrollForm.semester
  })
  ElMessage.success('选课添加成功')
  enrollments.value = await courseApi.listEnrollments()
}

async function removeEnrollment(id: number) {
  await courseApi.deleteEnrollment(id)
  ElMessage.success('退选成功')
  enrollments.value = await courseApi.listEnrollments()
}

onMounted(loadAll)
</script>
