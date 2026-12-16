import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { CompletedWishes } from './pages/CompletedWishes';
import { CreateWish } from './pages/CreateWish';
import { Dashboard } from './pages/Dashboard';
import { Explore } from './pages/Explore';
import { ForgotPassword } from './pages/ForgotPassword';
import { FulfillWish } from './pages/FulfillWish';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Messages } from './pages/Messages';
import { Register } from './pages/Register';
import { ResetPassword } from './pages/ResetPassword';
import { WishDetails } from './pages/WishDetails';

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="explore" element={<Explore />} />
              <Route path="wishes/:id" element={<WishDetails />} />
              <Route path="create" element={<CreateWish />} />
              <Route path="fulfill/:id" element={<FulfillWish />} />
              <Route path="completed" element={<CompletedWishes />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password" element={<ResetPassword />} />
              <Route
                path="dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="messages"
                element={
                  <ProtectedRoute>
                    <Messages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AppProvider>
  );
}
