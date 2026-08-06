const STORAGE_KEY = 'uconnect-notifications'

const DEFAULTS = {
  student: [
    {
      id: 1,
      type: 'question',
      title: 'New answer to your question',
      message: 'Someone answered your question about Data Structures',
      time: '2 hours ago',
      read: false,
      starred: false,
    },
    {
      id: 2,
      type: 'assignment',
      title: 'Assignment deadline approaching',
      message: 'Your Database assignment is due in 2 days',
      time: '5 hours ago',
      read: false,
      starred: false,
    },
    {
      id: 3,
      type: 'class',
      title: 'Class reminder',
      message: 'Operating Systems class starts in 30 minutes',
      time: '1 day ago',
      read: true,
      starred: false,
    },
    {
      id: 4,
      type: 'announcement',
      title: 'New announcement',
      message: 'Mid-term exam schedule has been updated',
      time: '2 days ago',
      read: true,
      starred: false,
    },
  ],
  faculty: [
    {
      id: 1,
      type: 'assignment',
      title: 'Student submitted assignment',
      message: 'Rahul Kumar submitted DSA Assignment 2 in G-17',
      time: '1 hour ago',
      read: false,
      starred: false,
    },
    {
      id: 2,
      type: 'question',
      title: 'New doubt posted in class',
      message: 'Priya Sharma posted a doubt in DSA G-18 — Segment Trees',
      time: '3 hours ago',
      read: false,
      starred: false,
    },
    {
      id: 3,
      type: 'class',
      title: 'Student joined the class group',
      message: 'Amit Singh joined DSA G-19',
      time: '5 hours ago',
      read: true,
      starred: false,
    },
    {
      id: 4,
      type: 'assignment',
      title: 'Student submitted assignment',
      message: 'Sneha Patel submitted DSA Assignment 1 in G-17',
      time: '1 day ago',
      read: true,
      starred: false,
    },
  ],
}

const loadAll = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    return JSON.parse(stored)
  } catch {
    return null
  }
}

const saveAll = (payload) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  window.dispatchEvent(new Event('uconnect-notifications'))
}

export const loadNotifications = (role) => {
  const key = role === 'faculty' ? 'faculty' : 'student'
  const stored = loadAll()
  if (stored && Array.isArray(stored[key])) {
    return stored[key]
  }
  return DEFAULTS[key]
}

export const saveNotifications = (role, notifications) => {
  const key = role === 'faculty' ? 'faculty' : 'student'
  const stored = loadAll() || {}
  stored[key] = notifications
  saveAll(stored)
}

export const getUnreadCount = (role) =>
  loadNotifications(role).filter((notification) => !notification.read).length
