import { lazy, Suspense, useEffect } from 'react'
import { Center, Loader } from '@mantine/core'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { authApi } from './api'
import SiteLayout from './components/SiteLayout'
import { setLanguage } from './i18n'
import { useAuth, useIsAuthed } from './store/auth'

const HomePage = lazy(() => import('./pages/home/HomePage'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const CoursesPage = lazy(() => import('./pages/learn/CoursesPage'))
const CoursePage = lazy(() => import('./pages/learn/CoursePage'))
const LessonPage = lazy(() => import('./pages/learn/LessonPage'))
const TestPage = lazy(() => import('./pages/learn/TestPage'))
const PricingPage = lazy(() => import('./pages/account/PricingPage'))
const PaymentResultPage = lazy(() => import('./pages/account/PaymentResultPage'))
const CertificatesPage = lazy(() => import('./pages/account/CertificatesPage'))
const VerifyPage = lazy(() => import('./pages/account/VerifyPage'))
const ProfilePage = lazy(() => import('./pages/account/ProfilePage'))

function RequireAuth({ children }: { children: React.ReactNode }) {
  const authed = useIsAuthed()
  const { pathname, search } = useLocation()
  if (!authed) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />
  return <>{children}</>
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  return useIsAuthed() ? <Navigate to="/courses" replace /> : <>{children}</>
}

export default function App() {
  const authed = useIsAuthed()

  // Keep the stored profile fresh (name, role, language) after a reload.
  useEffect(() => {
    if (!authed) return
    authApi
      .me()
      .then((u) => {
        useAuth.getState().setUser(u)
        setLanguage(u.language)
      })
      .catch(() => undefined)
  }, [authed])

  const fallback = (
    <Center h="60vh">
      <Loader />
    </Center>
  )

  return (
    <Suspense fallback={fallback}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnly>
              <RegisterPage />
            </GuestOnly>
          }
        />
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="verify/:code?" element={<VerifyPage />} />
          <Route
            path="courses"
            element={
              <RequireAuth>
                <CoursesPage />
              </RequireAuth>
            }
          />
          <Route
            path="courses/:id"
            element={
              <RequireAuth>
                <CoursePage />
              </RequireAuth>
            }
          />
          <Route
            path="lessons/:id"
            element={
              <RequireAuth>
                <LessonPage />
              </RequireAuth>
            }
          />
          <Route
            path="lessons/:id/test"
            element={
              <RequireAuth>
                <TestPage />
              </RequireAuth>
            }
          />
          <Route
            path="payments/result"
            element={
              <RequireAuth>
                <PaymentResultPage />
              </RequireAuth>
            }
          />
          <Route
            path="certificates"
            element={
              <RequireAuth>
                <CertificatesPage />
              </RequireAuth>
            }
          />
          <Route
            path="profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
