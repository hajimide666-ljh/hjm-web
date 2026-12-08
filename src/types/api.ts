export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  page_size: number
}

export interface SysRole {
  id: number
  code: string
  name: string
  level: number
  description: string
  status: number
}

export interface SysMenu {
  id: number
  parent_id: number
  name: string
  path: string
  component: string
  icon: string
  perm_code: string
  menu_type: string
  sort_order: number
  visible: boolean
}

export interface SysDepartment {
  id: number
  parent_id: number
  name: string
  code: string
  dept_type: string
  sort_order: number
}

export interface SysUser {
  id: number
  username: string
  real_name: string
  role_id: number
  dept_id: number
  user_level: string
  card_uid?: string | null
  phone: string
  email: string
  status: number
  role?: SysRole
  department?: SysDepartment
}

export interface EduCourse {
  id: number
  course_code: string
  course_name: string
  teacher_id: number
  dept_id: number
  semester: string
  credit: number
  course_type: string
  description: string
  status: number
  teacher?: SysUser
  department?: SysDepartment
}

export interface EduCourseSchedule {
  id: number
  course_id: number
  teacher_id: number
  class_dept_id: number
  classroom: string
  day_of_week: number
  start_section: number
  end_section: number
  start_week: number
  end_week: number
  semester: string
  course?: EduCourse
  teacher?: SysUser
  class_dept?: SysDepartment
}

export interface EduCourseEnrollment {
  id: number
  course_id: number
  student_id: number
  semester: string
  enrolled_at: string
  course?: EduCourse
  student?: SysUser
}

export interface EvalIndicator {
  id?: number
  template_id?: number
  title: string
  dimension: string
  weight: number
  max_score: number
  input_type: string
  sort_order: number
}

export interface EvalTemplate {
  id: number
  name: string
  stage: string
  eval_type: string
  total_score: number
  description: string
  status: number
  indicators?: EvalIndicator[]
}

export interface EvalTargetDTO {
  user_id: number
  real_name: string
  username: string
  user_level: string
  submitted: boolean
}

export interface EvalTask {
  id: number
  title: string
  course_id: number
  schedule_id?: number | null
  template_id: number
  stage: string
  eval_type: string
  start_time: string
  end_time: string
  allow_online: boolean
  allow_hardware: boolean
  status: string
  course?: EduCourse
  template?: EvalTemplate
  targets?: EvalTargetDTO[]
}

export interface EvalRecord {
  id: number
  task_id: number
  evaluator_id: number
  target_user_id: number
  course_id: number
  eval_type: string
  stage: string
  total_score: number
  comment: string
  source: string
  device_code: string
  card_uid: string
  is_anonymous: boolean
  submitted_at: string
  task?: EvalTask
  course?: EduCourse
  evaluator?: SysUser
  target_user?: SysUser
}

export interface HwDevice {
  id: number
  device_code: string
  device_name: string
  classroom: string
  current_task_id?: number | null
  led_mode: string
  led_text: string
  online_status: number
  ip_address: string
  firmware_version: string
  last_heartbeat_at?: string | null
  current_task?: EvalTask
}

export interface HwCommLog {
  id: number
  device_code: string
  direction: string
  msg_type: string
  topic: string
  card_uid: string
  user_id?: number | null
  payload: string
  ack_status: string
  error_msg: string
  created_at: string
}

export interface SysAuditLog {
  id: number
  user_id?: number | null
  username: string
  role_code: string
  module: string
  action: string
  http_method: string
  request_path: string
  client_ip: string
  request_body: string
  response_code: number
  status: string
  duration_ms: number
  error_msg: string
  created_at: string
}

export interface OverviewStats {
  total_users: number
  total_courses: number
  active_tasks: number
  total_records: number
  web_records: number
  hardware_records: number
  online_devices: number
  average_score: number
}

export interface ChartStats {
  course_bar: Array<{ course_name: string; avg_score: number; count: number }>
  stage_bar: Array<{ stage: string; label: string; avg_score: number; count: number }>
  score_distribution: Array<{ name: string; value: number }>
  source_pie: Array<{ name: string; value: number }>
}
