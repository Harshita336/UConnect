import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { loadQuestions } from '../utils/questionsStore'
import { loadClasses } from '../utils/classesStore'
import { loadNotifications } from '../utils/notificationsStore'

const AppDataContext = createContext(null)

const safeParse = (raw) => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const normalizeClass = (c) => ({
  ...c,
  id: c?.id ?? Date.now(),
  name: c?.name ?? 'Untitled Class',
  group: c?.group ?? '',
  semester: c?.semester ?? '',
  description: c?.description ?? '',
  instructor: c?.instructor ?? '',
  studentsCount: Number.isFinite(c?.students) ? c.students : (Array.isArray(c?.studentsList) ? c.studentsList.length : 0),
  studentsList: Array.isArray(c?.studentsList) ? c.studentsList : [],
  announcements: Array.isArray(c?.announcements) ? c.announcements : [],
  resources: Array.isArray(c?.resources) ? c.resources : [],
  assignments: Array.isArray(c?.assignments) ? c.assignments : [],
  doubts: Array.isArray(c?.doubts) ? c.doubts : [],
})

export function AppDataProvider({ children }) {
  const [query, setQuery] = useState('')

  // Auth (single source of truth) - Use sessionStorage instead of localStorage
  // sessionStorage clears when browser/tab closes, but persists on page reload
  const [user, setUser] = useState(() => safeParse(sessionStorage.getItem('user')))

  useEffect(() => {
    if (user) sessionStorage.setItem('user', JSON.stringify(user))
    else sessionStorage.removeItem('user')
  }, [user])

  const login = useCallback((userData) => {
    setUser(userData)
  }, [])
  const logout = useCallback(() => setUser(null), [])

  // Questions + Answers (single source of truth)
  const [questions, setQuestions] = useState(() => {
    const stored = safeParse(localStorage.getItem('questions'))
    if (Array.isArray(stored) && stored.length) return stored
    const seeded = loadQuestions()
    localStorage.setItem('questions', JSON.stringify(seeded))
    return seeded
  })
  useEffect(() => {
    localStorage.setItem('questions', JSON.stringify(questions))
  }, [questions])

  const getQuestionById = (id) => questions.find((q) => String(q.id) === String(id))

  const addQuestion = (payload) => {
    const next = {
      id: Date.now().toString(),
      classroomId: payload.classroomId ?? null,
      title: String(payload.title || '').trim(),
      description: String(payload.description || '').trim(),
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      likes: 0,
      dislikes: 0,
      askedBy: payload.askedBy || 'User',
      timeAgo: payload.timeAgo || 'Just now',
      userId: payload.userId || 'unknown-user',
      reactions: {},
      answers: [],
    }
    setQuestions((current) => [next, ...current])
    return next.id
  }

  const editQuestion = (questionId, updates) => {
    setQuestions((current) =>
      current.map((q) =>
        String(q.id) === String(questionId)
          ? {
            ...q,
            ...updates,
            edited: true,
          }
          : q
      )
    )
  }

  const deleteQuestion = (questionId) => {
    setQuestions((current) => current.filter((q) => String(q.id) !== String(questionId)))
  }

  const addAnswer = (questionId, payload) => {
    const nextAnswer = {
      id: Date.now(),
      content: String(payload.content || '').trim(),
      author: payload.author || 'User',
      timeAgo: payload.timeAgo || 'Just now',
      upvotes: 0,
      likes: 0,
      dislikes: 0,
      isTeacher: Boolean(payload.isTeacher),
      userId: payload.userId || 'unknown-user',
    }
    setQuestions((current) =>
      current.map((q) =>
        String(q.id) === String(questionId)
          ? { ...q, answers: [...(q.answers || []), nextAnswer] }
          : q
      )
    )
    return nextAnswer.id
  }

  const editAnswer = (questionId, answerId, updates) => {
    setQuestions((current) =>
      current.map((q) => {
        if (String(q.id) !== String(questionId)) return q
        return {
          ...q,
          answers: (q.answers || []).map((a) =>
            a.id === answerId ? { ...a, ...updates, edited: true } : a
          ),
        }
      })
    )
  }

  const deleteAnswer = (questionId, answerId) => {
    setQuestions((current) =>
      current.map((q) => {
        if (String(q.id) !== String(questionId)) return q
        return { ...q, answers: (q.answers || []).filter((a) => a.id !== answerId) }
      })
    )
  }

  // Classes (single source of truth)
  const [classes, setClasses] = useState(() => {
    const stored = safeParse(localStorage.getItem('uconnect-classes'))
    const base = Array.isArray(stored) && stored.length ? stored : loadClasses()
    return base.map(normalizeClass)
  })
  useEffect(() => {
    localStorage.setItem('uconnect-classes', JSON.stringify(classes))
  }, [classes])

  const getClassById = (id) => classes.find((c) => String(c.id) === String(id))

  const addClass = (payload) => {
    const next = normalizeClass({ ...payload, id: Date.now() })
    setClasses((current) => [next, ...current])
    return next.id
  }

  const updateClass = (classId, updates) => {
    setClasses((current) =>
      current.map((c) => (String(c.id) === String(classId) ? normalizeClass({ ...c, ...updates }) : c))
    )
  }

  const deleteClass = (classId) => {
    setClasses((current) => current.filter((c) => String(c.id) !== String(classId)))
  }

  const addStudentToClass = (classId, student) => {
    setClasses((current) =>
      current.map((c) => {
        if (String(c.id) !== String(classId)) return c
        const exists = (c.studentsList || []).some((s) => String(s.id) === String(student.id))
        if (exists) return c
        const nextList = [student, ...(c.studentsList || [])]
        return normalizeClass({ ...c, studentsList: nextList, students: nextList.length })
      })
    )
  }

  const removeStudentFromClass = (classId, studentId) => {
    setClasses((current) =>
      current.map((c) => {
        if (String(c.id) !== String(classId)) return c
        const nextList = (c.studentsList || []).filter((s) => String(s.id) !== String(studentId))
        return normalizeClass({ ...c, studentsList: nextList, students: nextList.length })
      })
    )
  }

  // Notifications (single source of truth)
  const [notificationsByRole, setNotificationsByRole] = useState(() => {
    const student = loadNotifications('student')
    const faculty = loadNotifications('faculty')
    return { student, faculty }
  })
  useEffect(() => {
    localStorage.setItem('uconnect-notifications-student', JSON.stringify(notificationsByRole.student || []))
    localStorage.setItem('uconnect-notifications-faculty', JSON.stringify(notificationsByRole.faculty || []))
  }, [notificationsByRole])

  const getNotifications = (role) => notificationsByRole[role] || []
  const setNotifications = (role, next) => {
    setNotificationsByRole((current) => ({ ...current, [role]: next }))
  }

  const value = useMemo(
    () => ({
      // auth
      user,
      login,
      logout,

      // global search
      query,
      setQuery,

      // questions
      questions,
      getQuestionById,
      addQuestion,
      editQuestion,
      deleteQuestion,
      addAnswer,
      editAnswer,
      deleteAnswer,

      // classes
      classes,
      getClassById,
      addClass,
      updateClass,
      deleteClass,
      addStudentToClass,
      removeStudentFromClass,

      // notifications
      getNotifications,
      setNotifications,
    }),
    [user, query, questions, classes, notificationsByRole]
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}

