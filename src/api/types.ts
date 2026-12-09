// Types mirror the Go API (GET /docs/doc.json). IDs are strings; texts come as ru/uz pairs.

export type Lang = 'ru' | 'uz'
export type LocalizedText = { ru: string; uz: string }
export type Role = 'nurse' | 'methodologist' | 'admin'

export interface User {
  id: string
  phone: string
  email: string
  name: string
  language: Lang
  role: Role
  is_active: boolean
  created_at: string
}

export interface TokensResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
  user: User
}

export interface ErrorResponse {
  error: { code: string; message: string; details?: Record<string, unknown> }
}

// ---------- catalog ----------
export interface CourseCard {
  id: string
  title: LocalizedText
  description: LocalizedText
  lessons_total: number
  lessons_completed: number
  progress_percent: number
  certificate_id?: string
}

export type LessonStatus = 'locked' | 'available' | 'completed'

export interface LessonCard {
  id: string
  title: LocalizedText
  status: LessonStatus
  is_free: boolean
  requires_subscription: boolean
  has_video: boolean
  has_test: boolean
  video_watched: boolean
  test_passed: boolean
  duration_sec: number
}

export interface ModuleView {
  id: string
  title: LocalizedText
  description: LocalizedText
  lessons: LessonCard[]
}

export interface CourseDetail extends CourseCard {
  has_subscription: boolean
  next_lesson_id?: string
  modules: ModuleView[]
}

export interface LessonDetail {
  id: string
  course_id: string
  module_id: string
  title: LocalizedText
  lecture_text: LocalizedText
  is_free: boolean
  video_langs: Lang[]
  duration_sec: number
  watched_sec: number
  video_watched: boolean
  has_test: boolean
  question_count: number
  test_pass_percent: number
  test_unlocked: boolean
  test_passed: boolean
  can_mark_read: boolean
  completed: boolean
  prev_lesson_id?: string
  next_lesson_id?: string
}

export interface LearningResult {
  lesson_completed: boolean
  course_completed: boolean
  certificate_id?: string
}

// ---------- video ----------
export interface Playback {
  video_id: string
  embed_url: string
  expires_at: string
  lang: Lang
  requested_lang: Lang
  is_fallback: boolean
  duration_sec: number
  resume_from_sec: number
  video_watched: boolean
  watermark_text: string
  provider: 'bunny'
}

export interface ProgressResponse extends LearningResult {
  duration_sec: number
  last_position_sec: number
  watched_sec: number
  watched_percent: number
  video_watched: boolean
}

// ---------- quiz ----------
export interface QuestionView {
  id: string
  kind: 'single' | 'multiple'
  text: LocalizedText
  options: { id: string; text: LocalizedText }[]
}

export interface TestView {
  lesson_id: string
  pass_percent: number
  passed: boolean
  best_score: number
  /** null = unlimited (already passed, or staff) */
  attempts_left: number | null
  retry_at?: string
  questions: QuestionView[]
}

export interface AttemptResult extends LearningResult {
  attempt_id: string
  passed: boolean
  score_percent: number
  pass_percent: number
  correct_count: number
  total_count: number
  /** null = unlimited (already passed, or staff) */
  attempts_left: number | null
  retry_at?: string
  /** only present after passing */
  results?: { question_id: string; correct: boolean }[] | null
}

export interface AttemptItem {
  id: string
  passed: boolean
  score_percent: number
  correct_count: number
  total_count: number
  created_at: string
}

// ---------- billing ----------
export interface Plan {
  id: string
  name: string
  price_tiyin: number
  period_days: number
  is_active: boolean
}

export type Provider = 'payme' | 'click'

export interface Payment {
  id: string
  number: number
  plan_id: string
  plan_name: string
  provider: Provider | 'manual'
  amount_tiyin: number
  period_days: number
  status: 'pending' | 'paid' | 'cancelled'
  subscription_id?: string
  created_at: string
  paid_at?: string
  cancelled_at?: string
}

export interface Subscription {
  id: string
  plan_id: string
  plan_name: string
  status: 'active' | 'expired' | 'cancelled'
  starts_at: string
  ends_at: string
}

export interface MySubscription {
  active: boolean
  active_until?: string
  items: Subscription[]
}

export interface Page<T> {
  items: T[]
  page: number
  page_size: number
  total: number
}

// ---------- certificates ----------
export interface Certificate {
  id: string
  code: string
  course_id: string
  course_title: LocalizedText
  full_name: string
  issued_at: string
  verify_url: string
}
