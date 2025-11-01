"use client"
import { useEffect, useRef } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom"
import { AnimatePresence } from "framer-motion"
import { AuthProvider, useAuth } from "./shared/context/AuthContext"
import { ThemeProvider } from "./shared/context/ThemeContext"
import { SessionProvider } from "./shared/context/SessionContext"
import { SessionLockProvider, useSessionLock } from "./modules/session-lock/SessionLockContext"
import { NotificationProvider } from "./modules/dashboard/components/header/notifications/context/NotificationContext"
import NotificationContainer from "./modules/dashboard/components/header/notifications/components/NotificationContainer"
import NotificationPanel from "./modules/dashboard/components/header/notifications/components/NotificationPanel"
import NotificationHandler from "./modules/dashboard/components/header/notifications/components/NotificationHandler"
import SessionLockModal from "./modules/session-lock/SessionLockModal"
import LoadingScreen from "./shared/components/LoadingScreen"
import LoginPage from "./modules/login/pages/LoginPage"
import ForgotPasswordPage from "./modules/forgot-password/pages/ForgotPasswordPage"
import DashboardLayout from "./modules/dashboard/layouts/DashboardLayout"
import DashboardHome from "./modules/dashboard/pages/DashboardHome"
import OptionsPurePage from "./modules/dashboard/secure_pure/options"
import SessionAlerts from "./shared/components/SessionAlerts"

// 🔒 TODAS LAS RUTAS REQUIEREN AUTENTICACIÓN (excepto login y forgot-password)
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth()
  const { showExpireModal } = useSessionLock()
  const location = useLocation()
  
  const sessionExpired = typeof window !== "undefined" && localStorage.getItem('session_expired') === 'true'

  if (loading) {
    console.log("⏳ ProtectedRoute: Verificando autenticación...")
    return <div>Cargando...</div>
  }

  // 🚫 Si no está autenticado, redirigir a login
  if (!isAuthenticated || !user || showExpireModal || sessionExpired) {
    console.log("❌ ProtectedRoute: Sin autenticación - Redirigiendo a login")
    
    // Limpiar flags problemáticos
    if (sessionExpired) {
      localStorage.removeItem('session_expired')
    }
    
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  console.log("✅ ProtectedRoute: Acceso permitido a", location.pathname)
  return children
}

// 🔓 SOLO para Login y Forgot Password - Si ya está autenticado, redirige al dashboard
const AuthOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) {
    console.log("⏳ AuthOnlyRoute: Verificando autenticación...")
    return <div>Cargando...</div>
  }

  // ✅ Si está autenticado, redirigir al dashboard
  if (isAuthenticated && user) {
    console.log("✅ AuthOnlyRoute: Usuario ya autenticado - Redirigiendo a dashboard")
    return <Navigate to="/dashboard" replace />
  }

  console.log("✅ AuthOnlyRoute: Acceso a página de autenticación permitido")
  return children
}

function NavigationBlocker() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handlePopState = () => {
      const auth = localStorage.getItem('auth')
      const logoutReason = localStorage.getItem('logout_reason')
      
      if (!auth && logoutReason && location.pathname !== '/login' && location.pathname !== '/forgot-password') {
        console.log('🚫 Bloqueando navegación - Sesión cerrada')
        window.history.pushState(null, '', '/login')
        navigate('/login', { replace: true })
      }
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [navigate, location.pathname])

  return null
}

function SessionExpiredHandler() {
  const location = useLocation()
  
  useEffect(() => {
    const sessionExpired = localStorage.getItem('session_expired')
    
    if (sessionExpired === 'true' && location.pathname !== '/login') {
      console.log("🧹 Limpiando flag de sesión expirada")
      localStorage.removeItem('session_expired')
    }
  }, [location.pathname])
  
  return null
}

function PageReloadProtection() {
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!isAuthenticated) {
        console.log('🔄 Recarga detectada sin sesión activa')
        // NO eliminar logout_reason para que las notificaciones se procesen
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isAuthenticated])

  return null
}

// 🌐 Componente para ocultar elementos de Google Translate no deseados
function GoogleTranslateCleanup() {
  useEffect(() => {
    // Ocultar la barra superior de Google Translate
    const hideGoogleBar = () => {
      const iframe = document.querySelector('.goog-te-banner-frame')
      if (iframe) {
        iframe.style.display = 'none'
      }
      
      // Resetear el body top que Google Translate modifica
      document.body.style.top = '0'
      
      // Ocultar el widget flotante si aparece
      const floatWidget = document.querySelector('.goog-te-gadget')
      if (floatWidget && floatWidget.parentElement) {
        floatWidget.parentElement.style.display = 'none'
      }
    }

    // Ejecutar inmediatamente y cada segundo por 5 segundos
    hideGoogleBar()
    const interval = setInterval(hideGoogleBar, 1000)
    
    setTimeout(() => {
      clearInterval(interval)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return null
}

function AppContent() {
  const { showLoadingScreen, loadingMessage, loadingDestination, isAuthenticated, user } = useAuth()
  const location = useLocation()
  
  useEffect(() => {
    console.log("📊 Estado de autenticación actual:", {
      isAuthenticated,
      hasUser: !!user,
      userEmail: user?.email,
      currentPath: location.pathname
    })
  }, [isAuthenticated, user, location.pathname])

  useEffect(() => {
    const blockNavigation = () => {
      const auth = localStorage.getItem('auth')
      if (!auth && window.location.pathname !== '/login' && window.location.pathname !== '/forgot-password') {
        window.history.pushState(null, '', '/login')
      }
    }

    window.addEventListener('popstate', blockNavigation)

    return () => {
      window.removeEventListener('popstate', blockNavigation)
    }
  }, [])
  
  return (
    <>
      {/* 🌐 Limpiador de Google Translate */}
      <GoogleTranslateCleanup />
      
      <SessionAlerts />
      <SessionExpiredHandler />
      <NavigationBlocker />
      <PageReloadProtection />
      <SessionLockModal />
      
      {/* 🔔 Sistema de Notificaciones */}
      <NotificationContainer />
      <NotificationPanel />
      <NotificationHandler />

      <AnimatePresence>
        {showLoadingScreen && (
          <LoadingScreen message={loadingMessage} destination={loadingDestination} />
        )}
      </AnimatePresence>

      <Routes>
        {/* 🔓 ÚNICAS RUTAS SIN PROTECCIÓN: Login y Forgot Password */}
        <Route
          path="/login"
          element={
            <AuthOnlyRoute>
              <LoginPage />
            </AuthOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <AuthOnlyRoute>
              <ForgotPasswordPage />
            </AuthOnlyRoute>
          }
        />

        {/* 🔒 TODAS LAS DEMÁS RUTAS REQUIEREN AUTENTICACIÓN */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="secure_pure/options" element={<OptionsPurePage />} />
        </Route>

        {/* 🔒 Cualquier otra ruta redirige a login si no está autenticado */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <NotificationProvider>
            <SessionProvider>
              <SessionLockProvider>
                <AppContent />
              </SessionLockProvider>
            </SessionProvider>
          </NotificationProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  )
}

export default App