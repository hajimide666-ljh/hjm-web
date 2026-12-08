import request from './request'
import type { EvalRecord, EvalTask, EvalTemplate } from '@/types/api'

export const evaluationApi = {
  listTemplates(params?: { stage?: string; eval_type?: string }): Promise<EvalTemplate[]> {
    return request.get('/templates', { params })
  },
  createTemplate(data: any): Promise<EvalTemplate> {
    return request.post('/templates', data)
  },
  updateTemplate(id: number, data: any): Promise<EvalTemplate> {
    return request.put(`/templates/${id}`, data)
  },
  deleteTemplate(id: number): Promise<void> {
    return request.delete(`/templates/${id}`)
  },
  listTasks(params?: { stage?: string; eval_type?: string; status?: string }): Promise<EvalTask[]> {
    return request.get('/tasks', { params })
  },
  myTasks(): Promise<EvalTask[]> {
    return request.get('/tasks/my')
  },
  createTask(data: any): Promise<EvalTask> {
    return request.post('/tasks', data)
  },
  updateTaskStatus(id: number, status: string): Promise<void> {
    return request.patch(`/tasks/${id}/status`, { status })
  },
  deleteTask(id: number): Promise<void> {
    return request.delete(`/tasks/${id}`)
  },
  submit(data: {
    task_id: number
    target_user_id: number
    items: Array<{ indicator_id: number; score: number; text_answer?: string }>
    comment: string
    is_anonymous: boolean
  }): Promise<EvalRecord> {
    return request.post('/evaluations/submit', data)
  },
  mySubmitted(): Promise<EvalRecord[]> {
    return request.get('/evaluations/my-submitted')
  },
  myReceived(): Promise<EvalRecord[]> {
    return request.get('/evaluations/my-received')
  },
  listAll(params?: { stage?: string; eval_type?: string; source?: string; course_id?: number }): Promise<EvalRecord[]> {
    return request.get('/evaluations', { params })
  }
}
