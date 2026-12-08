import request from './request'
import type { SysMenu, SysUser } from '@/types/api'

export interface LoginResponse {
  token: string
  user: SysUser
  menus: SysMenu[]
  perms: string[]
}

export const authApi = {
  login(data: { username: string; password: string }): Promise<LoginResponse> {
    return request.post('/auth/login', data)
  },
  me(): Promise<LoginResponse> {
    return request.get('/auth/me')
  },
  logout(): Promise<void> {
    return request.post('/auth/logout')
  }
}
