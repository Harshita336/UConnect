import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { loadNotifications, saveNotifications } from '../../utils/notificationsStore'
import './Notification.css'

function Notification({ user }) {
  const navigate = useNavigate();
  const location = useLocation();

  const role = user?.role === 'faculty' ? 'faculty' : 'student'
  const [filter, setFilter] = useState('all')
  const [notifications, setNotifications] = useState(() => loadNotifications(role))

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') return notifications.filter(n => !n.read)
    if (filter === 'starred') return notifications.filter(n => n.starred)
    return notifications
  }, [filter, notifications])

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      setNotifications((current) => {
        const next = current.map((n) => n.id === notification.id ? { ...n, read: true } : n)
        saveNotifications(role, next)
        return next
      })
    }
    if (notification.type === 'question') {
      navigate('/community')
    } else if (notification.type === 'assignment' || notification.type === 'class') {
      if (user && user.role === 'faculty') navigate('/faculty-classes')
      else navigate('/my-courses')
    }
  };

  const toggleRead = (id) => {
    setNotifications((current) => {
      const next = current.map((n) => n.id === id ? { ...n, read: !n.read } : n)
      saveNotifications(role, next)
      return next
    })
  }

  const toggleStar = (id) => {
    setNotifications((current) => {
      const next = current.map((n) => n.id === id ? { ...n, starred: !n.starred } : n)
      saveNotifications(role, next)
      return next
    })
  }

  const deleteNotification = (id) => {
    setNotifications((current) => {
      const next = current.filter((n) => n.id !== id)
      saveNotifications(role, next)
      return next
    })
  }

  return (
    <div className="notification-page">
      <div className="notification-content">
        <button
          className="back-button"
          onClick={() => navigate(location.state?.from || (user?.role === 'faculty' ? '/faculty-classes' : '/community'))}
        >
          ← Back
        </button>
        <div className="notification-header">
          <h1 className="notification-title">Notifications</h1>
          <div className="notification-filters">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread
            </button>
            <button
              className={`filter-btn ${filter === 'starred' ? 'active' : ''}`}
              onClick={() => setFilter('starred')}
            >
              Starred
            </button>
          </div>
        </div>

        <div className="notification-list">
          {filteredNotifications.length === 0 ? (
            <div className="empty-state-card compact">
              <h2>No notifications</h2>
              <p>You're all caught up for this filter.</p>
            </div>
          ) : filteredNotifications.map(notification => (
            <div
              key={notification.id}
              className={`notification-item ${notification.read ? 'read' : 'unread'}`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="notification-icon">
                {notification.type === 'question' && <i className="fa-solid fa-question"></i>}
                {notification.type === 'assignment' && <i className="fa-solid fa-clipboard"></i>}
                {notification.type === 'class' && <i className="fa-solid fa-book"></i>}
                {notification.type === 'announcement' && <i className="fa-solid fa-bullhorn"></i>}
              </div>
              <div className="notification-body">
                <h3 className="notification-title-text">{notification.title}</h3>
                <p className="notification-message">{notification.message}</p>
                <span className="notification-time">{notification.time}</span>
              </div>
              <div className="notification-actions" onClick={(event) => event.stopPropagation()}>
                <button className="action-btn" onClick={() => toggleRead(notification.id)}>
                  {notification.read ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button className="icon-action" onClick={() => toggleStar(notification.id)}>
                  {notification.starred ? '★' : '☆'}
                </button>
                <button className="icon-action danger" onClick={() => deleteNotification(notification.id)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
              {!notification.read && <div className="unread-indicator"></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Notification;