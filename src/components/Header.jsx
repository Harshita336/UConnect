import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getIdentityFromEmail } from '../utils/identity'
import { getUnreadCount } from '../utils/notificationsStore'
import { useAppData } from '../contexts/AppDataContext'
import './AppLayout.css'

function Header({ user }) {
  const navigate = useNavigate()
  const { query, setQuery } = useAppData()
  const identity = getIdentityFromEmail(user?.email || '')
  const displayName = identity.name || user?.name || 'User'
  const isAuthenticated = Boolean(user)
  const coursesLabel = user?.role === 'faculty' ? 'Manage Classes' : 'My Courses'
  const coursesTarget = user?.role === 'faculty' ? '/manage-classes' : '/my-courses'
  const roleKey = user?.role === 'faculty' ? 'faculty' : 'student'
  const [hasUnread, setHasUnread] = useState(() => getUnreadCount(roleKey) > 0)

  const greeting = useMemo(() => displayName, [displayName])

  useEffect(() => {
    const refresh = () => setHasUnread(getUnreadCount(roleKey) > 0)
    refresh()
    window.addEventListener('uconnect-notifications', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('uconnect-notifications', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [roleKey])

  const goHome = () => {
    if (user?.role === 'faculty') {
      navigate('/community')
      return
    }

    if (user?.role === 'student') {
      navigate('/community')
      return
    }

    navigate('/')
  }

  return (
    <header className="app-topbar">
      <div className="app-topbar-left">
        <div
          className="app-brand"
          onClick={goHome}
          style={{ cursor: 'pointer' }}
        >
          <div className="app-brand-icon"><i className="fa-solid fa-graduation-cap"></i></div>
          <div className="app-brand-text">UConnect</div>
        </div>
      </div>

      <div className="app-topbar-center">
        <div className="app-search">
          <i className="fa-solid fa-magnifying-glass app-search-ico"></i>
          <input
            className="app-search-input"
            placeholder="Search questions, classrooms, notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="app-topbar-right">
        <button
          className="app-icon-button"
          onClick={() => navigate(isAuthenticated ? (user?.role === 'faculty' ? '/community' : coursesTarget) : '/login')}
          aria-label={coursesLabel}
          title={coursesLabel}
          type="button"
        >
          <i className="fa-solid fa-book-open"></i>
        </button>
        <button
          className="app-icon-button app-notification-button"
          onClick={() => navigate(isAuthenticated ? '/notifications' : '/login')}
          aria-label="Notifications"
          title="Notifications"
          type="button"
        >
          <i className="fa-solid fa-bell"></i>
          {hasUnread && <span className="app-notification-dot" aria-hidden="true" />}
        </button>
        <button
          className="app-profile-button"
          onClick={() => navigate(isAuthenticated ? '/profile' : '/login')}
          type="button"
        >
          <span className="app-profile-name">{isAuthenticated ? greeting : 'Login'}</span>
          <span className="app-avatar"><i className="fa-solid fa-user"></i></span>
        </button>
      </div>
    </header>
  )
}

export default Header