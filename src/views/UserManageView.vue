<template>
  <el-row :gutter="16">
    <el-col :xs="24" :md="6">
      <el-card shadow="never" header="学校 / 学院 / 班级分级">
        <el-tree
          :data="deptTree"
          :props="{ label: 'name', children: 'children' }"
          default-expand-all
          @node-click="onDeptSelect"
        />
      </el-card>
    </el-col>
    <el-col :xs="24" :md="18">
      <el-card shadow="never">
        <template #header>
          <el-row justify="space-between" align="middle">
            <el-space>
              <el-input v-model="keyword" placeholder="搜索账号/姓名/校园IC卡号" clearable />
              <el-button type="primary" @click="loadUsers">搜索</el-button>
              <el-button @click="resetFilter">重置</el-button>
            </el-space>
            <el-button type="success" @click="openUserDialog()">新增用户</el-button>
          </el-row>
        </template>

        <el-table :data="users" border stripe>
          <el-table-column prop="username" label="账号" width="110" />
          <el-table-column prop="real_name" label="姓名" width="100" />
          <el-table-column label="角色分级" width="130">
            <template #default="{ row }">
              <el-tag :type="roleTagType(row.role?.level)">
                L{{ row.role?.level }} {{ row.role?.name }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="user_level" label="职称 / 年级" width="110" />
          <el-table-column label="所属部门" min-width="150">
            <template #default="{ row }">{{ row.department?.name }}</template>
          </el-table-column>
          <el-table-column label="校园IC卡UID" width="130">
            <template #default="{ row }">
              <el-tag v-if="row.card_uid" type="warning">{{ row.card_uid }}</el-tag>
              <el-text v-else type="info">未绑定</el-text>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140">
            <template #default="{ row }">
              <el-button link type="primary" @click="openUserDialog(row)">编辑/绑卡</el-button>
              <el-button v-if="row.id !== 1" link type="danger" @click="removeUser(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-col>
  </el-row>

  <el-dialog v-model="dialogVisible" :title="userForm.id ? '编辑用户与IC卡绑定' : '新增用户'" width="520px">
    <el-form :model="userForm" label-width="100px">
      <el-form-item label="登录账号"><el-input v-model="userForm.username" :disabled="Boolean(userForm.id)" /></el-form-item>
      <el-form-item label="真实姓名"><el-input v-model="userForm.real_name" /></el-form-item>
      <el-form-item label="登录密码"><el-input v-model="userForm.password" placeholder="新增默认123456，编辑留空不修改" /></el-form-item>
      <el-form-item label="角色分级">
        <el-select v-model="userForm.role_id">
          <el-option v-for="r in roles" :key="r.id" :label="`L${r.level} - ${r.name}`" :value="r.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属部门">
        <el-select v-model="userForm.dept_id">
          <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="分级标签"><el-input v-model="userForm.user_level" placeholder="如：教授 / 讲师 / 大三学生" /></el-form-item>
      <el-form-item label="校园IC卡UID"><el-input v-model="userForm.card_uid" placeholder="8位十六进制如 04D1E2F1" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveUser">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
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

const deptTree = computed(() => {
  const map = new Map<number, any>()
  const roots: any[] = []
  for (const d of departments.value) {
    map.set(d.id, { ...d, children: [] })
  }
  for (const d of departments.value) {
    const node = map.get(d.id)
    if (d.parent_id && map.has(d.parent_id)) {
      map.get(d.parent_id).children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
})

function roleTagType(level?: number) {
  if (level === 1) return 'danger'
  if (level === 2) return 'warning'
  if (level === 3) return 'success'
  return 'primary'
}

function onDeptSelect(node: any) {
  selectedDeptId.value = node.id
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
  ElMessage.success('用户信息保存成功')
  dialogVisible.value = false
  await loadUsers()
}

async function removeUser(id: number) {
  await userApi.deleteUser(id)
  ElMessage.success('已删除用户')
  await loadUsers()
}

onMounted(async () => {
  await loadMeta()
  await loadUsers()
})
</script>
