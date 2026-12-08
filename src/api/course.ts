import request from './request'
import type { EduCourse, EduCourseEnrollment, EduCourseSchedule } from '@/types/api'

export const courseApi = {
  listCourses(params?: { keyword?: string; semester?: string }): Promise<EduCourse[]> {
    return request.get('/courses', { params })
  },
  createCourse(data: any): Promise<EduCourse> {
    return request.post('/courses', data)
  },
  updateCourse(id: number, data: any): Promise<EduCourse> {
    return request.put(`/courses/${id}`, data)
  },
  deleteCourse(id: number): Promise<void> {
    return request.delete(`/courses/${id}`)
  },
  listSchedules(params?: { semester?: string; teacher_id?: number; class_dept_id?: number; mine?: boolean }): Promise<EduCourseSchedule[]> {
    return request.get('/schedules', { params })
  },
  createSchedule(data: any): Promise<EduCourseSchedule> {
    return request.post('/schedules', data)
  },
  deleteSchedule(id: number): Promise<void> {
    return request.delete(`/schedules/${id}`)
  },
  listEnrollments(params?: { course_id?: number }): Promise<EduCourseEnrollment[]> {
    return request.get('/enrollments', { params })
  },
  createEnrollment(data: { course_id: number; student_id: number; semester: string }): Promise<EduCourseEnrollment> {
    return request.post('/enrollments', data)
  },
  deleteEnrollment(id: number): Promise<void> {
    return request.delete(`/enrollments/${id}`)
  }
}
