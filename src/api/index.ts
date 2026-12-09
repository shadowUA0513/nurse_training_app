import { api } from './client'
import type {
  AttemptItem,
  AttemptResult,
  Certificate,
  CourseCard,
  CourseDetail,
  Lang,
  LearningResult,
  LessonDetail,
  MySubscription,
  Page,
  Payment,
  Plan,
  Playback,
  ProgressResponse,
  Provider,
  TestView,
  TokensResponse,
  User,
} from './types'

const data = <T>(p: Promise<{ data: T }>) => p.then((r) => r.data)

export const authApi = {
  login: (phone: string, password: string) => data(api.post<TokensResponse>('/auth/login', { phone, password })),
  register: (body: { name: string; phone: string; password: string; language: Lang }) =>
    data(api.post<TokensResponse>('/auth/register', body)),
  logout: (refresh_token: string) => api.post('/auth/logout', { refresh_token }),
  me: () => data(api.get<User>('/me')),
  updateMe: (body: Partial<Pick<User, 'name' | 'email' | 'language'>>) => data(api.patch<User>('/me', body)),
  changePassword: (current_password: string, new_password: string) => api.post('/me/password', { current_password, new_password }),
}

export const catalogApi = {
  courses: () => data(api.get<CourseCard[]>('/courses')),
  course: (id: string) => data(api.get<CourseDetail>(`/courses/${id}`)),
  lesson: (id: string) => data(api.get<LessonDetail>(`/lessons/${id}`)),
  complete: (id: string) => data(api.post<LearningResult>(`/lessons/${id}/complete`)),
  playback: (id: string, lang?: Lang) => data(api.get<Playback>(`/lessons/${id}/playback`, { params: { lang } })),
  progress: (id: string, body: { video_id: string; from_sec: number; to_sec: number }) =>
    data(api.post<ProgressResponse>(`/lessons/${id}/progress`, body)),
  test: (id: string) => data(api.get<TestView>(`/lessons/${id}/test`)),
  attempts: (id: string) => data(api.get<AttemptItem[]>(`/lessons/${id}/test/attempts`)),
  submit: (id: string, answers: { question_id: string; option_ids: string[] }[]) =>
    data(api.post<AttemptResult>(`/lessons/${id}/test/attempts`, { answers })),
}

export const billingApi = {
  plans: () => data(api.get<Plan[]>('/plans')),
  subscription: () => data(api.get<MySubscription>('/me/subscription')),
  payments: (page = 1) => data(api.get<Page<Payment>>('/me/payments', { params: { page, page_size: 20 } })),
  checkout: (plan_id: string, provider: Provider) =>
    data(api.post<{ pay_url: string; payment: Payment }>('/payments', { plan_id, provider })),
  payment: (id: string) => data(api.get<Payment>(`/payments/${id}`)),
}

export const certificatesApi = {
  mine: () => data(api.get<Certificate[]>('/me/certificates')),
  verify: (code: string) => data(api.get<Certificate>(`/certificates/verify/${encodeURIComponent(code)}`)),
  pdf: (id: string, lang?: Lang) => data(api.get<Blob>(`/certificates/${id}/pdf`, { params: { lang }, responseType: 'blob' })),
}
