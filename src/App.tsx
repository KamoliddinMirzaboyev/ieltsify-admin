import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AnimatePresence } from 'framer-motion';
import AdminLayout from './layouts/AdminLayout';
import PageTransition from './components/ui/PageTransition';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContextBase';
import { ThemeProvider } from './contexts/ThemeProvider';
import './index.css';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const PaymentRequestsPage = lazy(() => import('./pages/PaymentRequestsPage'));
const TariffsPage = lazy(() => import('./pages/TariffsPage'));
const SystemLogsPage = lazy(() => import('./pages/SystemLogsPage'));
const ListeningPage = lazy(() => import('./pages/ListeningPage'));
const ReadingPage = lazy(() => import('./pages/ReadingPage'));
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const PageLoader = () => (
  <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: 13 }}>
    Yuklanmoqda...
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/login"
            element={
              <PageTransition>
                <LoginPage />
              </PageTransition>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<PageTransition><DashboardPage /></PageTransition>} />
            <Route path="payments" element={<PageTransition><PaymentRequestsPage /></PageTransition>} />
            <Route path="tariffs" element={<PageTransition><TariffsPage /></PageTransition>} />
            <Route path="system-logs" element={<PageTransition><SystemLogsPage /></PageTransition>} />
            <Route path="users" element={<PageTransition><UsersPage /></PageTransition>} />
            <Route path="reading" element={<PageTransition><ReadingPage /></PageTransition>} />
            <Route path="listening" element={<PageTransition><ListeningPage /></PageTransition>} />
            <Route path="resources" element={<PageTransition><ResourcesPage /></PageTransition>} />
            <Route path="profile" element={<PageTransition><ProfilePage /></PageTransition>} />
          </Route>
          <Route
            path="*"
            element={
              <PageTransition>
                <NotFoundPage />
              </PageTransition>
            }
          />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors closeButton theme="system" />
          <AnimatedRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
