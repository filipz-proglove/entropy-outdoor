import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { AuthProvider } from './auth/AuthContext'
import { I18nProvider, useI18n } from './i18n/I18nContext'
import { isAuthConfigured } from './auth/cognito'
import { HomeRedirect, RequireAuth } from './auth/guards'
import { AppLayout } from './components/AppLayout'
import { ActivitiesPage } from './pages/ActivitiesPage'
import { ActivityDetailPage } from './pages/ActivityDetailPage'
import { DashboardPage } from './pages/DashboardPage'
import { InactiveReportPage } from './pages/InactiveReportPage'
import { LoginPage } from './pages/LoginPage'
import { MemberDetailPage, MyProfilePage } from './pages/MemberDetailPage'
import { MembersPage } from './pages/MembersPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000 } },
})

const staff = ['admin', 'guide'] as const

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomeRedirect /> },
      { path: 'me', element: <MyProfilePage /> },
      { path: 'dashboard', element: <RequireAuth roles={[...staff]}><DashboardPage /></RequireAuth> },
      { path: 'members', element: <RequireAuth roles={[...staff]}><MembersPage /></RequireAuth> },
      { path: 'members/:id', element: <RequireAuth roles={[...staff]}><MemberDetailPage /></RequireAuth> },
      { path: 'activities', element: <RequireAuth roles={[...staff]}><ActivitiesPage /></RequireAuth> },
      { path: 'activities/:id', element: <ActivityDetailPage /> },
      { path: 'reports/inactive', element: <RequireAuth roles={['admin']}><InactiveReportPage /></RequireAuth> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return (
    <I18nProvider>
      {isAuthConfigured ? (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </QueryClientProvider>
      ) : (
        <NotConfigured />
      )}
    </I18nProvider>
  )
}

function NotConfigured() {
  const { t } = useI18n()
  return <div className="state">{t('state.notConfigured')}</div>
}
