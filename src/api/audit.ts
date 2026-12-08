import request from './request'
import type { PageResult, SysAuditLog } from '@/types/api'

export const auditApi = {
  listLogs(params?: { page?: number; page_size?: number; module?: string; status?: string; username?: string }): Promise<PageResult<SysAuditLog>> {
    return request.get('/audit-logs', { params })
  }
}
