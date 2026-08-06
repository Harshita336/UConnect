import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import socket from "./services/socket";
import AppLayout from './components/AppLayout'
import LoginPage from './FrontEnd/components/NewLogin/LoginPage'

import StudentDashboard from './FrontEnd/components/StudentDashboard'
import FacultyDashboard from './FrontEnd/components/FacultyDashboard'
import FacultyMain from './FrontEnd/components/FacultyMain'
import FacultyDoubts from './FrontEnd/components/FacultyDoubts'
import Header from './components/Header'
import './App.css'
import { AppDataProvider, useAppData } from './contexts/AppDataContext'
import MyCourses from "./FrontEnd/components/MyCourses";
import Community from "./FrontEnd/components/Community";
import AskQuestion from "./FrontEnd/components/AskQuestion";
import Notification from "./FrontEnd/components/Notification";
import AskDoubt from "./FrontEnd/components/AskDoubt";
import ClassDoubt from "./FrontEnd/components/ClassDoubt";
import UserProfile from "./FrontEnd/components/UserProfile";
import QuestionDetail from "./FrontEnd/components/QuestionDetail";
import ClassroomDetail from "./FrontEnd/components/ClassroomDetail";
import ManageClasses from "./FrontEnd/components/ManageClasses";
import LandingPage from "./FrontEnd/components/LandingPage";

function DashboardRedirect() {
  const { login } = useAppData();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/me`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.user) {
            login(data.user);
            const destination = data.user.role === 'faculty' ? '/faculty-classes' : '/community';
            navigate(destination, { replace: true });
          } else {
            setError('No user data returned from authentication.');
            setTimeout(() => navigate('/login', { replace: true }), 2000);
          }
        } else {
          setError('Authentication failed. Please try again.');
          setTimeout(() => navigate('/login', { replace: true }), 2000);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
        setError('Network error. Please try again.');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
      }
    };

    fetchUser();
  }, [login, navigate]);

  return (
    <div className="dashboard-redirect-container" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      background: 'linear-gradient(135deg, #1e1e38 0%, #0d0d1a 100%)',
      color: '#ffffff',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div className="spinner-glow" style={{
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        border: '3px solid rgba(255,255,255,0.1)',
        borderTopColor: '#4285F4',
        animation: 'spin 1s ease-in-out infinite',
        marginBottom: '20px'
      }} />
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', fontWeight: 600 }}>
        {error ? 'Authentication Error' : 'Completing Sign In...'}
      </h3>
      <p style={{ margin: 0, fontSize: '0.9rem', color: '#a0a0c0' }}>
        {error || 'Redirecting you to UConnect...'}
      </p>
    </div>
  );
}

function AppRoutes() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isAuthReady, setIsAuthReady] = useState(false)
  const [hasNavigated, setHasNavigated] = useState(false)
  const isLandingRoute = location.pathname === '/'
  const isLoginRoute = location.pathname === '/login'
  const { user, login, logout } = useAppData()

  useEffect(() => {
    if (!user?._id) return;

    socket.emit("user-online", user._id);
  }, [user]);

  useEffect(() => {
    const handleOnlineUsers = (users) => {
      console.log("Online users:", users);
    };

    socket.on("online-users", handleOnlineUsers);
    return () => {
      socket.off("online-users", handleOnlineUsers);
    };
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/me`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.user) {
            login(data.user);
          } else {
            logout();
          }
        } else {
          logout();
        }
      } catch (err) {
        console.error('Silent session check failed:', err);
      }
      setIsAuthReady(true);
    };

    checkSession();
  }, [login, logout]);

  const handleLogin = (userData) => {
    login(userData)
    setHasNavigated(true)
    const destination = userData?.role === 'faculty' ? '/faculty-classes' : '/community'
    navigate(destination, { replace: true })
  }

  const handleLogout = async () => {
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/logout`, {
        credentials: 'include'
      });
    } catch (err) {
      console.error('Backend logout failed:', err);
    }
    logout()
    navigate('/', { replace: true })
  }

  if (!isAuthReady) {
    return null
  }

  return (
    <div className={`App ${isLandingRoute ? 'is-landing' : ''}`}>
      {!isLoginRoute && !isLandingRoute && <Header user={user} />}
      <Routes>
        <Route
          path="/"
          element={<LandingPage />}
        />
        <Route
          path="/login"
          element={user ? <Navigate to={user.role === 'faculty' ? '/faculty-classes' : '/community'} replace /> : <LoginPage onLogin={handleLogin} />}
        />
        <Route
          path="/dashboard"
          element={<DashboardRedirect />}
        />
        <Route
          path="/ask-question"
          element={
            user && user.role === 'student' ? (
              <AskQuestion user={user} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/student-dashboard"
          element={
            user && user.role === 'student' ? (
              <StudentDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/faculty-dashboard"
          element={
            user && user.role === 'faculty' ? (
              <FacultyDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          element={
            user ? (
              <AppLayout user={user} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="/my-courses" element={user?.role === 'student' ? <MyCourses user={user} /> : <Navigate to="/faculty-classes" replace />} />
          <Route path="/profile" element={<UserProfile user={user} onLogout={handleLogout} />} />
          <Route path="/manage-classes" element={user?.role === 'faculty' ? <ManageClasses user={user} /> : <Navigate to="/community" replace />} />
          <Route path="/question/:id" element={<QuestionDetail user={user} />} />
          <Route path="/classroom/:id" element={<ClassroomDetail user={user} />} />
          <Route path="/classroom/:id/assignments/:assignmentId" element={<ClassroomDetail user={user} />} />
          <Route path="/classroom/:id/resources" element={<ClassroomDetail user={user} />} />
          <Route path="/notifications" element={<Notification user={user} />} />
          <Route path="/community" element={<Community user={user} />} />
          <Route path="/faculty-classes" element={user?.role === 'faculty' ? <FacultyMain user={user} /> : <Navigate to="/my-courses" replace />} />
          <Route path="/faculty-doubts" element={user?.role === 'faculty' ? <FacultyDoubts user={user} /> : <Navigate to="/my-courses" replace />} />
          <Route path="/ask-doubt/:classId" element={<AskDoubt user={user} />} />
          <Route path="/class-doubt/:classId/:doubtId" element={<ClassDoubt user={user} />} />
          <Route path="/student-dashboard" element={user?.role === 'student' ? <StudentDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/community" replace />} />
          <Route path="/faculty-dashboard" element={user?.role === 'faculty' ? <FacultyDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/community" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

function App() {
  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
    };

    const handleConnectError = (error) => {
      console.error("Socket connection error:", error);
    };

    const handleDisconnect = (reason) => {
      console.log("Socket disconnected:", reason);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);
    };
  }, []);

  return (
    <Router>
      <AppDataProvider>
        <AppRoutes />
      </AppDataProvider>
    </Router>
  )
}

export default App;