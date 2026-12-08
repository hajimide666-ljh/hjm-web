import request from './request'
import type { PageResult, SysDepartment, SysRole, SysUser } from '@/types/api'

export const userApi = {
  listRoles(): Promise<SysRole[]> {
    return request.get('/roles')
  },
  listDepartments(): Promise<SysDepartment[]> {
    return request.get('/departments')
  },
  createDepartment(data: Partial<SysDepartment>): Promise<SysDepartment> {
    return request.post('/departments', data)
  },
  listUsers(params?: { page?: number; page_size?: number; keyword?: string; role_id?: number; dept_id?: number }): Promise<PageResult<SysUser>> {
    return request.get('/users', { params })
  },
  createUser(data: any): Promise<SysUser> {
    return request.post('/users', data)
  },
  updateUser(id: number, data: any): Promise<SysUser> {
    return request.put(`/users/${id}`, data)
  },
  deleteUser(id: number): Promise<void> {
    return request.delete(`/users/${id}`)
  }
}
