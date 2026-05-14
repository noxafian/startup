import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import './index.css'

// Import all the pages we need
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SubmitProjectPage from './pages/SubmitProjectPage'
import ClientDashboard from './pages/ClientDashboard'
import ProjectDetailPage from './pages/ProjectDetailPage'

// Admin pages
import AdminDashboard from './pages/AdminDashboard'
import AdminProjectsPage from './pages/AdminProjectsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminManagePage from './pages/AdminManagePage'
import NotFoundPage from './pages/NotFoundPage'

// Wrapper component to protect routes that need authentication
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth()
  
  // redirect to login if not authenticated
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  
  // if admin-only route, redirect regular users to their dashboard
  if (adminOnly && !isAdmin()) return <Navigate to="/dashboard" replace />
  
  return children
}

// For login/register pages - redirect if already logged in
function PublicRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  
  if (isAuthenticated()) {
    // send them to the right dashboard based on role
    return <Navigate to={isAdmin() ? '/admin' : '/dashboard'} replace />
  }
  
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes - anyone can access */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Client routes - need to be logged in */}
      <Route path="/dashboard" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
      <Route path="/submit-project" element={<ProtectedRoute><SubmitProjectPage /></ProtectedRoute>} />
      <Route path="/project/:id" element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />

      {/* Admin only routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/projects" element={<ProtectedRoute adminOnly><AdminProjectsPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/manage" element={<ProtectedRoute adminOnly><AdminManagePage /></ProtectedRoute>} />

      {/* 404 catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Toast notifications - styled to match our dark theme */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { 
              background: '#141830', 
              color: '#e2e8f0', 
              border: '1px solid rgba(255,255,255,0.1)' 
            },
            success: { 
              iconTheme: { primary: '#06d6a0', secondary: '#141830' } 
            },
            error: { 
              iconTheme: { primary: '#ef4444', secondary: '#141830' } 
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
