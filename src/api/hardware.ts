import request from './request'
import type { HwCommLog, HwDevice } from '@/types/api'

export const hardwareApi = {
  listDevices(): Promise<HwDevice[]> {
    return request.get('/hardware/devices')
  },
  createDevice(data: { device_code: string; device_name: string; classroom: string; current_task_id?: number | null }): Promise<HwDevice> {
    return request.post('/hardware/devices', data)
  },
  updateDevice(code: string, data: { device_name?: string; classroom?: string; current_task_id?: number | null }): Promise<HwDevice> {
    return request.put(`/hardware/devices/${code}`, data)
  },
  controlLED(code: string, data: { mode: string; text: string; brightness?: number; duration_ms?: number }): Promise<any> {
    return request.post(`/hardware/devices/${code}/led`, data)
  },
  listLogs(params?: { device_code?: string; msg_type?: string }): Promise<HwCommLog[]> {
    return request.get('/hardware/logs', { params })
  },
  simulateCard(data: { device_code: string; raw_card: string; mode?: string }): Promise<any> {
    return request.post('/hardware/simulate/card', data)
  },
  simulateSubmit(data: {
    device_code: string
    raw_card: string
    task_id: number
    target_user_id: number
    quick_score: number
    comment: string
    is_anonymous: boolean
  }): Promise<any> {
    return request.post('/hardware/simulate/submit', data)
  }
}
