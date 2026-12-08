<template>
  <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
    <div class="card bg-base-100 shadow border border-base-300">
      <div class="card-body">
        <h3 class="card-title text-base">学校 / 学院 / 班级分级</h3>
        <ul class="menu menu-sm bg-base-100 w-full p-0">
          <li v-for="d in departments" :key="d.id">
            <a :class="{ 'menu-active': selectedDeptId === d.id }" @click="onDeptSelect(d)">
              <span class="badge badge-ghost badge-xs">{{ d.dept_type }}</span>
              <span>{{ d.name }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="card bg-base-100 shadow border border-base-300 lg:col-span-3">
      <div class="card-body">
        <div class="flex flex-wrap justify-between gap-2 mb-3">
          <div class="flex flex-wrap gap-2">
            <input v-model="keyword" class="input input-bordered input-sm w-56" placeholder="搜索账号/姓名/校园IC卡号" />
            <button class="btn btn-primary btn-sm" @click="loadUsers">搜索</button>
            <button class="btn btn-ghost btn-sm" @click="resetFilter">重置</button>
          </div>
          <button class="btn btn-success btn-sm" @click="openUserDialog()">新增用户</button>
        </div>

        <div class="overflow-x-auto">
          <table class="table table-zebra w-full">
            <thead>
              <tr>
                <th>账号</th>
                <th>姓名</th>
                <th>角色分级</th>
                <th>职称 / 年级</th>
                <th>所属部门</th>
                <th>校园IC卡UID</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in users" :key="row.id">
                <td class="font-mono text-xs">{{ row.username }}</td>
                <td class="font-medium">{{ row.real_name }}</td>
                <td>
                  <span class="badge badge-sm" :class="roleBadgeClass(row.role?.level)">
                    L{{ row.role?.level }} {{ row.role?.name }}
                  </span>
                </td>
                <td>{{ row.user_level }}</td>
                <td>{{ row.department?.name }}</td>
                <td>
                  <span v-if="row.card_uid" class="badge badge-warning badge-outline badge-sm">{{ row.card_uid }}</span>
                  <span v-else class="text-xs opacity-50">未绑定</span>
                </td>
                <td class="flex gap-2">
                  <button class="btn btn-link btn-xs" @click="openUserDialog(row)">编辑/绑卡</button>
                  <button v-if="row.id !== 1" class="btn btn-link text-error btn-xs" @click="removeUser(row.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <dialog class="modal" :class="{ 'modal-open': dialogVisible }">
      <div class="modal-box">
        <h3 class="font-bold text-lg mb-3">{{ userForm.id ? '编辑用户与IC卡绑定' : '新增用户' }}</h3>
        <div class="flex flex-col gap-2">
          <input v-model="userForm.username" :disabled="Boolean(userForm.id)" class="input input-bordered w-full" placeholder="登录账号" />
          <input v-model="userForm.real_name" class="input input-bordered w-full" placeholder="真实姓名" />
          <input v-model="userForm.password" class="input input-bordered w-full" placeholder="登录密码（新增默认123456，编辑留空不修改）" />
          <select v-model="userForm.role_id" class="select select-bordered w-full">
            <option v-for="r in roles" :key="r.id" :value="r.id">L{{ r.level }} - {{ r.name }}</option>
          </select>
          <select v-model="userForm.dept_id" class="select select-bordered w-full">
            <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
          <input v-model="userForm.user_level" class="input input-bordered w-full" placeholder="分级标签（如：教授 / 讲师 / 大三学生）" />
          <input v-model="userForm.card_uid" class="input input-bordered w-full" placeholder="校园IC卡UID（8位十六进制如 04D1E2F1）" />
        </div>
        <div class="modal-action">
          <button class="btn" @click="dialogVisible = false">取消</button>
          <button class="btn btn-primary" @click="saveUser">保存</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { toast } from '@/utils/toast'
import { userApi } from '@/api/user'
import type { SysDepartment, SysRole, SysUser } from '@/types/api'

const roles = ref<SysRole[]>([])
const departments = ref<SysDepartment[]>([])
const users = ref<SysUser[]>([])
const keyword = ref('')
const selectedDeptId = ref<number | undefined>(undefined)

const dialogVisible = ref(false)
const userForm = reactive<any>({
  id: 0,
  username: '',
  password: '',
  real_name: '',
  role_id: 4,
  dept_id: 4,
  user_level: '大三学生',
  card_uid: ''
})

function roleBadgeClass(level?: number) {
  if (level === 1) return 'badge-error'
  if (level === 2) return 'badge-warning'
  if (level === 3) return 'badge-success'
  return 'badge-primary'
}

function onDeptSelect(dept: SysDepartment) {
  selectedDeptId.value = dept.id
  loadUsers()
}

function resetFilter() {
  keyword.value = ''
  selectedDeptId.value = undefined
  loadUsers()
}

async function loadUsers() {
  const res = await userApi.listUsers({
    page: 1,
    page_size: 100,
    keyword: keyword.value || undefined,
    dept_id: selectedDeptId.value
  })
  users.value = res.list
}

async function loadMeta() {
  const [r, d] = await Promise.all([userApi.listRoles(), userApi.listDepartments()])
  roles.value = r
  departments.value = d
}

function openUserDialog(row?: SysUser) {
  if (row) {
    Object.assign(userForm, {
      id: row.id,
      username: row.username,
      password: '',
      real_name: row.real_name,
      role_id: row.role_id,
      dept_id: row.dept_id,
      user_level: row.user_level,
      card_uid: row.card_uid || ''
    })
  } else {
    Object.assign(userForm, {
      id: 0,
      username: '',
      password: '',
      real_name: '',
      role_id: 4,
      dept_id: 4,
      user_level: '大三学生',
      card_uid: ''
    })
  }
  dialogVisible.value = true
}

async function saveUser() {
  if (userForm.id) {
    await userApi.updateUser(userForm.id, userForm)
  } else {
    await userApi.createUser(userForm)
  }
  toast.success('用户信息保存成功')
  dialogVisible.value = false
  await loadUsers()
}

async function removeUser(id: number) {
  await userApi.deleteUser(id)
  toast.success('已删除用户')
  await loadUsers()
}

onMounted(async () => {
  await loadMeta()
  await loadUsers()
})
</script>
