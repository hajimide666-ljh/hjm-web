import request from './request'
import type { ChartStats, OverviewStats } from '@/types/api'

export const statsApi = {
  overview(): Promise<OverviewStats> {
    return request.get('/stats/overview')
  },
  charts(params?: { course_id?: number | string; stage?: string; eval_type?: string }): Promise<ChartStats> {
    return request.get('/stats/charts', { params })
  },
  exportExcel(params?: { course_id?: number | string; stage?: string; eval_type?: string }): Promise<any> {
    return request.get('/stats/export', {
      params,
      responseType: 'blob'
    })
  }
}
