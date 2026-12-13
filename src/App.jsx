import React from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { PortalProvider, usePortal } from './context/PortalContext';
import { PortalLayout } from './layouts/PortalLayout';

// Auth
import { LoginPage } from './pages/auth/LoginPage';
import { AccessRestrictedPage } from './pages/auth/AccessRestrictedPage';

// Overview & Analytics (Modules 1 - 5)
import { ExecutiveCockpitPage } from './pages/overview/ExecutiveCockpitPage';
import { CapabilityDashboardPage } from './pages/overview/CapabilityDashboardPage';
import { TrainingHoursPage } from './pages/overview/TrainingHoursPage';
import { LearningInterventionsPage } from './pages/overview/LearningInterventionsPage';
import { LearningEffectivenessPage } from './pages/overview/LearningEffectivenessPage';

// Training Management (Modules 9 - 14)
import { TrainingMasterPage } from './pages/training/TrainingMasterPage';
import { LearningNeedPage } from './pages/training/LearningNeedPage';
import { NominationsPage } from './pages/training/NominationsPage';
import { TrainingReadinessPage } from './pages/training/TrainingReadinessPage';
import { CalendarPlanPage } from './pages/training/CalendarPlanPage';
import { AttendancePage } from './pages/training/AttendancePage';

// People & Compliance (Modules 6 - 8, 16)
import { CompetencyEnginePage } from './pages/people/CompetencyEnginePage';
import { EmployeePassportPage } from './pages/people/EmployeePassportPage';
import { ManagerDashboardPage } from './pages/people/ManagerDashboardPage';
import { CompliancePage } from './pages/people/CompliancePage';

// Budget & Alerts (Modules 15, 17)
import { BudgetAopPage } from './pages/budget/BudgetAopPage';
import { AlertsNotificationsPage } from './pages/budget/AlertsNotificationsPage';

function RequireAuth({ children }) {
  const { isAuthenticated } = usePortal();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequireRoleRoute({ path, children }) {
  const { canAccessRoute } = usePortal();
  if (!canAccessRoute(path)) {
    return <AccessRestrictedPage />;
  }
  return children;
}

function LoginGuard() {
  const { isAuthenticated, defaultRoute } = usePortal();
  if (isAuthenticated) {
    return <Navigate to={defaultRoute} replace />;
  }
  return <LoginPage />;
}

function DefaultRedirect() {
  const { isAuthenticated, defaultRoute } = usePortal();
  return <Navigate to={isAuthenticated ? defaultRoute : '/login'} replace />;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<LoginGuard />} />

        <Route
          element={
            <RequireAuth>
              <PortalLayout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<DefaultRedirect />} />
          <Route path="/overview" element={<DefaultRedirect />} />
          <Route
            path="/overview/cockpit"
            element={
              <RequireRoleRoute path="/overview/cockpit">
                <ExecutiveCockpitPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/overview/capability"
            element={
              <RequireRoleRoute path="/overview/capability">
                <CapabilityDashboardPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/overview/training-hours"
            element={
              <RequireRoleRoute path="/overview/training-hours">
                <TrainingHoursPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/overview/interventions"
            element={
              <RequireRoleRoute path="/overview/interventions">
                <LearningInterventionsPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/overview/effectiveness"
            element={
              <RequireRoleRoute path="/overview/effectiveness">
                <LearningEffectivenessPage />
              </RequireRoleRoute>
            }
          />

          <Route path="/training" element={<DefaultRedirect />} />
          <Route
            path="/training/master"
            element={
              <RequireRoleRoute path="/training/master">
                <TrainingMasterPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/training/learning-needs"
            element={
              <RequireRoleRoute path="/training/learning-needs">
                <LearningNeedPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/training/nominations"
            element={
              <RequireRoleRoute path="/training/nominations">
                <NominationsPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/training/readiness"
            element={
              <RequireRoleRoute path="/training/readiness">
                <TrainingReadinessPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/training/calendar"
            element={
              <RequireRoleRoute path="/training/calendar">
                <CalendarPlanPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/training/attendance"
            element={
              <RequireRoleRoute path="/training/attendance">
                <AttendancePage />
              </RequireRoleRoute>
            }
          />

          <Route path="/people" element={<DefaultRedirect />} />
          <Route
            path="/people/competency"
            element={
              <RequireRoleRoute path="/people/competency">
                <CompetencyEnginePage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/people/passport"
            element={
              <RequireRoleRoute path="/people/passport">
                <EmployeePassportPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/people/manager"
            element={
              <RequireRoleRoute path="/people/manager">
                <ManagerDashboardPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/people/compliance"
            element={
              <RequireRoleRoute path="/people/compliance">
                <CompliancePage />
              </RequireRoleRoute>
            }
          />

          <Route path="/budget" element={<DefaultRedirect />} />
          <Route
            path="/budget/aop"
            element={
              <RequireRoleRoute path="/budget/aop">
                <BudgetAopPage />
              </RequireRoleRoute>
            }
          />
          <Route
            path="/budget/alerts"
            element={
              <RequireRoleRoute path="/budget/alerts">
                <AlertsNotificationsPage />
              </RequireRoleRoute>
            }
          />
        </Route>

        <Route path="*" element={<DefaultRedirect />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortalProvider>
        <HashRouter>
          <AnimatedRoutes />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3200,
              style: {
                background: '#17172B',
                color: '#FFFFFF',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: 600,
                padding: '10px 18px',
                boxShadow: '0 10px 30px rgba(23, 23, 43, 0.22)',
              },
            }}
          />
        </HashRouter>
      </PortalProvider>
    </MotionConfig>
  );
}
