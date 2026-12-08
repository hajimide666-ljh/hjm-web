import axios from 'axios'
import { toast } from '@/utils/toast'
import type { ApiResponse } from '@/types/api'

const request = axios.create({
  baseURL: '/api/v1',
  timeout: 15000
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('ljh_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    if (response.config.responseType === 'blob') {
      return response
    }
    const res = response.data as ApiResponse<any>
    if (res && typeof res.code === 'number' && res.code !== 0) {
      toast.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res.data
  },
  (error) => {
    const status = error.response?.status
    const msg = error.response?.data?.message || error.message || '网络请求异常'
    if (status === 401) {
      localStorage.removeItem('ljh_token')
      localStorage.removeItem('ljh_auth')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    toast.error(msg)
    return Promise.reject(error)
  }
)

export default request
