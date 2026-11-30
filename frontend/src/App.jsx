import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom"
import { useEffect } from "react"
import { Toaster } from "react-hot-toast"
import { AuthProvider } from "./context/AuthContext.jsx"
import { ThemeProvider } from "./context/ThemeContext.jsx"
import { useAuth } from "./hooks/useAuth.js"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import ErrorBoundary from "./components/ErrorBoundary.jsx"

// Pages
import Login from "./pages/Login.jsx"
import Register from "./pages/Register.jsx"
import Home from "./pages/Home.jsx"
import Feed from "./pages/Feed.jsx"
import PostDetail from "./pages/PostDetail.jsx"
import VideoDetail from "./pages/VideoDetail.jsx"
import Profile from "./pages/Profile.jsx"
import PrivateRoom from "./pages/PrivateRoom.jsx"
import CreatePost from "./pages/CreatePost.jsx"
import UploadVideo from "./pages/UploadVideo.jsx"
import Search from "./pages/Search.jsx"
import Notifications from "./pages/Notifications.jsx"
import ForgotPassword from "./pages/ForgotPassword.jsx"
import ResetPassword from "./pages/ResetPassword.jsx"
import NotFound from "./pages/NotFound.jsx"

// PublicOnlyRoute
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) return null

  if (user) {
    console.log("[PublicOnlyRoute] user already logged in, redirecting to /home")
    return <Navigate to="/home" replace />
  }

  return children
}

// RouteLogger
const RouteLogger = () => {
  const location = useLocation()

  useEffect(() => {
    console.log("[Route changed]", location.pathname)
  }, [location.pathname])

  return null
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Toaster
              position="top-center"
              toastOptions={{ duration: 3000 }}
            />

            <RouteLogger />

            <Routes>
              {/* PUBLIC ROUTES */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path="/forgot-password"
                element={
                  <PublicOnlyRoute>
                    <ForgotPassword />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path="/reset-password/:token"
                element={
                  <PublicOnlyRoute>
                    <ResetPassword />
                  </PublicOnlyRoute>
                }
              />

              {/* ROOT */}
              <Route path="/" element={<Navigate to="/home" replace />} />

              {/* PROTECTED ROUTES */}
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/feed"
                element={
                  <ProtectedRoute>
                    <Feed />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/posts/:postId"
                element={
                  <ProtectedRoute>
                    <PostDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/videos/:videoId"
                element={
                  <ProtectedRoute>
                    <VideoDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile/:username"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/private-room"
                element={
                  <ProtectedRoute>
                    <PrivateRoom />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/create-post"
                element={
                  <ProtectedRoute>
                    <CreatePost />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/upload-video"
                element={
                  <ProtectedRoute>
                    <UploadVideo />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    <Search />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App