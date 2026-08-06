import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import { loadClassResources, saveClassResources } from '../../utils/resourcesStore'
import './ClassroomDetail.css'

function ClassroomDetail({ user }) {
  const navigate = useNavigate();
  const { id, assignmentId } = useParams();
  const location = useLocation();
  const identity = getIdentityFromEmail(user?.email || '');
  const displayName = identity.name || user?.name || 'User';
  const currentUserId = identity.id || user?.studentId || user?.email || displayName
  const classroomId = Number(id) || 1
  const currentClassroomId = classroomId

  const [activeTab, setActiveTab] = useState('stream')
  const [searchQuery, setSearchQuery] = useState('')
  const [newDoubt, setNewDoubt] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [studentsList, setStudentsList] = useState([
    { id: '0002021101', name: 'Rahul Kumar', studentId: '0002021101' },
    { id: '0002021102', name: 'Priya Sharma', studentId: '0002021102' },
    { id: '0002021103', name: 'Amit Singh', studentId: '0002021103' }
  ])

  useEffect(() => {
    if (location.state?.openEdit) {
      setEditOpen(true);
    }
    if (location.state?.openTab) {
      setActiveTab(location.state.openTab);
    }
  }, [location.state]);

  useEffect(() => {
    if (location.pathname.includes('/assignments')) {
      setActiveTab('assignments')
    } else if (location.pathname.endsWith('/resources')) {
      setActiveTab('resources')
    }
  }, [location.pathname])

  const [assignments, setAssignments] = useState([
    { id: 1, title: 'Assignment 1', description: 'Linked Lists', dueDate: '2026-03-20', fileName: '' }
  ])
  const [submissionDrafts, setSubmissionDrafts] = useState({})
  const loadSubmissions = (classId) => {
    try {
      const stored = localStorage.getItem('uconnect-assignment-submissions')
      if (!stored) return {}
      const parsed = JSON.parse(stored)
      return parsed?.[classId] || {}
    } catch {
      return {}
    }
  }

  const saveSubmissions = (classId, payload) => {
    try {
      const stored = localStorage.getItem('uconnect-assignment-submissions')
      const parsed = stored ? JSON.parse(stored) : {}
      parsed[classId] = payload
      localStorage.setItem('uconnect-assignment-submissions', JSON.stringify(parsed))
    } catch {
      // ignore write errors
    }
  }

  const [classSubmissions, setClassSubmissions] = useState(() => loadSubmissions(classroomId))
  const [editingSubmissionByAssignment, setEditingSubmissionByAssignment] = useState({})
  const [activeAssignmentId, setActiveAssignmentId] = useState(null)
  const [submissionFilter, setSubmissionFilter] = useState('all')
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false)
  
  const [showResourceForm, setShowResourceForm] = useState(false)
  const [showAssignmentForm, setShowAssignmentForm] = useState(false)
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState(null)
  const [editingAssignment, setEditingAssignment] = useState(null)
  const [editingResource, setEditingResource] = useState(null)
  const [formErrors, setFormErrors] = useState({
    submission: '',
    editStudent: '',
    editClass: '',
    announcement: '',
    assignment: '',
    resource: '',
  })

  useEffect(() => {
    setClassSubmissions(loadSubmissions(classroomId))
    setEditingSubmissionByAssignment({})
  }, [classroomId])

  // Different content for each classroom
  const classroomData = {
    1: {
      id: 1,
      name: "Data Structures and Algorithms",
      instructor: "Dr. Rajesh Verma",
      semester: "CSE - Semester 3",
      students: 68,
      stream: [
        {
          id: 1,
          type: "exam",
          title: "Mid-term exam scheduled",
          description: "The mid-term exam will be held on March 15th. Topics covered: Arrays, Linked Lists, Trees.",
          timeAgo: "4 days ago"
        },
        {
          id: 2,
          type: "class",
          title: "Next class: Segment Trees",
          description: "Online class scheduled for Monday, March 10th at 10:00 AM. Join link will be shared 10 minutes before.",
          timeAgo: "5 days ago"
        }
      ],
      notes: [
        {
          id: 1,
          title: "Binary Search Trees - Lecture Notes.pdf",
          uploadedBy: "Dr. Rajesh Verma",
          uploadDate: "Mar 9, 2024"
        },
        {
          id: 2,
          title: "Graph Algorithms - Presentation.pptx",
          uploadedBy: "Dr. Rajesh Verma",
          uploadDate: "Mar 7, 2024"
        },
        {
          id: 3,
          title: "Dynamic Programming - Practice Problems.pdf",
          uploadedBy: "Dr. Rajesh Verma",
          uploadDate: "Feb 28, 2024"
        }
      ],
      doubts: [
        {
          id: 1,
          classroomId: 1,
          title: "How to implement segment trees with lazy propagation?",
          description: "I'm having trouble understanding how lazy propagation works in segment trees. Can someone explain it with a simple example? Also, how does it help in range updates?",
          askedBy: "Rahul Kumar",
          timeAgo: "2 hours ago",
          upvotes: 5,
          likes: 5,
          dislikes: 0,
          answers: [
            {
              id: 1,
              content: "Lazy propagation is used to defer updates to subtrees until they are needed. When you update a range, instead of updating all nodes, you mark the node with a lazy flag and propagate it down when accessing. For example, in range sum queries, you can add a value to a range by storing the increment in the lazy array.",
              author: "Dr. Rajesh Verma",
              timeAgo: "1 hour ago",
              upvotes: 8,
              isTeacher: true
            },
            {
              id: 2,
              content: "Think of it as a way to batch updates. The lazy flag tells you 'this subtree needs this update applied'. When you query a node that has lazy updates, you apply them to children and clear the flag. It's essential for efficient range updates in segment trees.",
              author: "Priya Sharma",
              timeAgo: "30 min ago",
              upvotes: 4,
              isTeacher: false
            }
          ]
        },
        {
          id: 2,
          classroomId: 1,
          title: "Can you explain the difference between BFS and DFS with examples?",
          description: "I keep getting confused between Breadth-First Search and Depth-First Search. Can someone give me a clear explanation with examples of when to use each?",
          askedBy: "Priya Sharma",
          timeAgo: "1 day ago",
          upvotes: 12,
          likes: 12,
          dislikes: 0,
          resolved: true,
          answers: [
            {
              id: 1,
              content: "BFS explores level by level using a queue - it's good for finding shortest paths in unweighted graphs. DFS goes deep first using a stack - it's better for topological sorting or detecting cycles. For example, in a maze, BFS finds the shortest path to exit, while DFS might go deep into one path first.",
              author: "Dr. Rajesh Verma",
              timeAgo: "20 hours ago",
              upvotes: 15,
              isTeacher: true
            }
          ]
        }
      ]
    },
    2: {
      id: 2,
      name: "Database Management Systems",
      instructor: "Prof. Anita Desai",
      semester: "CSE - Semester 4",
      students: 72,
      stream: [
        {
          id: 1,
          type: "assignment",
          title: "Assignment 2 due next week",
          description: "Complete the ER diagram design for the library management system. Submission deadline: March 18th.",
          timeAgo: "2 days ago"
        },
        {
          id: 2,
          type: "class",
          title: "Next class: Normalization",
          description: "We'll cover 1NF, 2NF, and 3NF with practical examples. Bring your textbooks.",
          timeAgo: "6 days ago"
        }
      ],
      notes: [
        {
          id: 1,
          title: "SQL Queries - Advanced Concepts.pdf",
          uploadedBy: "Prof. Anita Desai",
          uploadDate: "Mar 8, 2024"
        },
        {
          id: 2,
          title: "ER Diagrams - Tutorial.pptx",
          uploadedBy: "Prof. Anita Desai",
          uploadDate: "Mar 5, 2024"
        },
        {
          id: 3,
          title: "Transaction Management - Notes.pdf",
          uploadedBy: "Prof. Anita Desai",
          uploadDate: "Feb 25, 2024"
        }
      ],
      doubts: [
        {
          id: 1,
          classroomId: 2,
          title: "What's the difference between INNER JOIN and LEFT JOIN?",
          description: "I'm confused about when to use INNER JOIN vs LEFT JOIN in SQL. Can someone explain with examples?",
          askedBy: "Amit Singh",
          timeAgo: "3 hours ago",
          upvotes: 7,
          likes: 7,
          dislikes: 0,
          answers: [
            {
              id: 1,
              content: "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matching rows from the right table (NULL for non-matches). Use INNER JOIN when you want only common data, LEFT JOIN when you want all from left table regardless of matches.",
              author: "Prof. Anita Desai",
              timeAgo: "2 hours ago",
              upvotes: 10,
              isTeacher: true
            }
          ]
        },
        {
          id: 2,
          classroomId: 2,
          title: "How to design ER diagram for many-to-many relationships?",
          description: "I need help designing an ER diagram for a library system where books can be borrowed by multiple students and students can borrow multiple books. How do I handle the many-to-many relationship?",
          askedBy: "Sneha Patel",
          timeAgo: "2 days ago",
          upvotes: 9,
          likes: 9,
          dislikes: 0,
          resolved: true,
          answers: [
            {
              id: 1,
              content: "For many-to-many relationships, you need a junction table. Create three tables: Student, Book, and Borrowing. Borrowing table will have foreign keys to both Student and Book, plus additional attributes like borrow_date, return_date.",
              author: "Prof. Anita Desai",
              timeAgo: "1 day ago",
              upvotes: 12,
              isTeacher: true
            }
          ]
        }
      ]
    },
    3: {
      id: 3,
      name: "Operating Systems",
      instructor: "Dr. Suresh Nair",
      semester: "CSE - Semester 4",
      students: 65,
      stream: [
        {
          id: 1,
          type: "lab",
          title: "Lab session: Process Scheduling",
          description: "Hands-on implementation of FCFS, SJF, and Round Robin algorithms. Lab starts at 2:00 PM.",
          timeAgo: "1 day ago"
        },
        {
          id: 2,
          type: "class",
          title: "Next class: Memory Management",
          description: "We'll discuss paging, segmentation, and virtual memory concepts.",
          timeAgo: "3 days ago"
        }
      ],
      notes: [
        {
          id: 1,
          title: "Process Synchronization - Lecture.pdf",
          uploadedBy: "Dr. Suresh Nair",
          uploadDate: "Mar 6, 2024"
        },
        {
          id: 2,
          title: "Deadlock Prevention - Slides.pptx",
          uploadedBy: "Dr. Suresh Nair",
          uploadDate: "Mar 3, 2024"
        },
        {
          id: 3,
          title: "CPU Scheduling - Practice Problems.pdf",
          uploadedBy: "Dr. Suresh Nair",
          uploadDate: "Feb 27, 2024"
        }
      ],
      doubts: [
        {
          id: 1,
          classroomId: 3,
          title: "How does the banker's algorithm prevent deadlock?",
          description: "I understand deadlock prevention but the banker's algorithm seems complex. Can someone explain how it works step by step?",
          askedBy: "Priya Sharma",
          timeAgo: "4 hours ago",
          upvotes: 6,
          likes: 6,
          dislikes: 0,
          answers: [
            {
              id: 1,
              content: "The banker's algorithm treats processes as customers and resources as commodities. It maintains available, allocated, and maximum need matrices. Before granting a request, it checks if the system would be in a safe state after allocation. A safe state means there's a sequence where all processes can complete without deadlock.",
              author: "Dr. Suresh Nair",
              timeAgo: "3 hours ago",
              upvotes: 9,
              isTeacher: true
            }
          ]
        },
        {
          id: 2,
          classroomId: 3,
          title: "What's the difference between preemptive and non-preemptive scheduling?",
          description: "Can someone clarify the difference between preemptive and non-preemptive CPU scheduling algorithms with examples?",
          askedBy: "Rahul Kumar",
          timeAgo: "1 day ago",
          upvotes: 8,
          likes: 8,
          dislikes: 0,
          resolved: true,
          answers: [
            {
              id: 1,
              content: "In preemptive scheduling, the CPU can be taken away from a running process (e.g., Round Robin, SRTF). In non-preemptive, a process runs until completion or I/O (e.g., FCFS, SJF). Preemptive is more responsive but has higher overhead due to context switching.",
              author: "Dr. Suresh Nair",
              timeAgo: "18 hours ago",
              upvotes: 11,
              isTeacher: true
            }
          ]
        }
      ]
    }
  }

  const classroom = classroomData[classroomId] || classroomData[1]
  const mergeResources = (baseResources, storedResources) => {
    const merged = new Map()
    ;[...(baseResources || []), ...(storedResources || [])].forEach((item) => {
      const key = item.id ?? item.title
      if (!merged.has(key)) {
        merged.set(key, item)
      }
    })
    return Array.from(merged.values())
  }
  const [classInfo, setClassInfo] = useState(classroom)
  const [resources, setResources] = useState(() => {
    const stored = loadClassResources(classroomId)
    return mergeResources(classroom.notes || [], stored)
  })
  const [announcements, setAnnouncements] = useState(
    (classInfo.stream || []).map(s => ({ id: s.id, title: s.title, description: s.description, timeAgo: s.timeAgo, type: s.type }))
  )
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredStream = useMemo(() => {
    if (!normalizedQuery) return announcements

    return announcements.filter((item) => {
      const searchableText = [item.title, item.description, item.timeAgo]
        .join(' ')
        .toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }, [announcements, normalizedQuery])

  const filteredResources = useMemo(() => {
    if (!normalizedQuery) return resources

    return resources.filter((item) => {
      const searchableText = [item.title, item.uploadedBy, item.uploadDate, item.description, item.link]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }, [resources, normalizedQuery])

  const filteredDoubts = useMemo(() => {
    const doubts = (classInfo.doubts || []).filter((doubt) => doubt.classroomId === currentClassroomId)
    if (!normalizedQuery) return doubts

    return doubts.filter((doubt) => {
      const searchableText = [doubt.title, doubt.description, doubt.askedBy, doubt.timeAgo]
        .join(' ')
        .toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }, [classInfo.doubts, currentClassroomId, normalizedQuery])

  const getDoubtLikes = (doubt) => doubt.likes ?? doubt.upvotes ?? 0
  const getDoubtDislikes = (doubt) => doubt.dislikes ?? 0

  const updateDoubts = (updater) => {
    setClassInfo((current) => {
      if (!current) return current
      const nextDoubts = updater(current.doubts || [])
      return { ...current, doubts: nextDoubts }
    })
  }

  const handleDoubtLike = (event, doubtId) => {
    event.stopPropagation()
    updateDoubts((current) =>
      current.map((doubt) =>
        doubt.id === doubtId
          ? { ...doubt, likes: getDoubtLikes(doubt) + 1, dislikes: getDoubtDislikes(doubt) }
          : doubt
      )
    )
  }

  const handleDoubtDislike = (event, doubtId) => {
    event.stopPropagation()
    updateDoubts((current) =>
      current.map((doubt) =>
        doubt.id === doubtId
          ? { ...doubt, likes: getDoubtLikes(doubt), dislikes: getDoubtDislikes(doubt) + 1 }
          : doubt
      )
    )
  }

  useEffect(() => {
    const nextClass = classroomData[classroomId] || classroomData[1]
    setClassInfo(nextClass)
    const stored = loadClassResources(classroomId)
    setResources(mergeResources(nextClass.notes || [], stored))
    setAnnouncements((nextClass.stream || []).map(s => ({ id: s.id, title: s.title, description: s.description, timeAgo: s.timeAgo, type: s.type })))
  }, [classroomId])

  useEffect(() => {
    saveClassResources(classroomId, resources)
  }, [classroomId, resources])

  

  const handleAskDoubt = () => {
    if (!newDoubt.trim()) {
      setFormErrors((current) => ({ ...current, announcement: 'Please enter your doubt' }))
      return
    }
    setFormErrors((current) => ({ ...current, announcement: '' }))
    setNewDoubt('')
  }

  const handleDraftChange = (assignmentId, field, value) => {
    setSubmissionDrafts((current) => ({
      ...current,
      [assignmentId]: {
        ...current[assignmentId],
        [field]: value,
      },
    }))
  }

  const handleEditSubmissionStart = (assignmentId) => {
    const existing = classSubmissions?.[assignmentId]?.[currentUserId]
    if (!existing) return
    setEditingSubmissionByAssignment((current) => ({ ...current, [assignmentId]: true }))
    setSubmissionDrafts((current) => ({
      ...current,
      [assignmentId]: {
        ...current[assignmentId],
        note: current[assignmentId]?.note ?? existing.note ?? '',
      },
    }))
  }

  const handleEditSubmissionCancel = (assignmentId) => {
    setEditingSubmissionByAssignment((current) => ({ ...current, [assignmentId]: false }))
    setSubmissionDrafts((current) => ({
      ...current,
      [assignmentId]: {
        ...current[assignmentId],
        file: null,
      },
    }))
  }

  const handleSubmitAssignment = (assignmentId, options = {}) => {
    const isEdit = Boolean(options.isEdit)
    const draft = submissionDrafts[assignmentId]
    const existingSubmission = classSubmissions?.[assignmentId]?.[currentUserId]

    if (!existingSubmission && !draft?.file) {
      setFormErrors((current) => ({ ...current, submission: 'Please upload your assignment file' }))
      return
    }
    setFormErrors((current) => ({ ...current, submission: '' }))

    const nextSubmission = {
      studentId: currentUserId,
      studentName: displayName,
      fileName: draft?.file?.name || existingSubmission?.fileName || draft?.fileName || 'assignment.pdf',
      note: draft?.note ?? existingSubmission?.note ?? '',
      submitted: true,
      edited: isEdit || existingSubmission?.edited || false,
      submittedAt: new Date().toISOString(),
    }

    setClassSubmissions((current) => {
      const next = {
        ...current,
        [assignmentId]: {
          ...(current[assignmentId] || {}),
          [currentUserId]: nextSubmission,
        },
      }
      saveSubmissions(classroomId, next)
      return next
    })

    setEditingSubmissionByAssignment((current) => ({ ...current, [assignmentId]: false }))
    setSubmissionDrafts((current) => ({
      ...current,
      [assignmentId]: {
        ...current[assignmentId],
        file: null,
      },
    }))
  }

  const handleOpenSubmissions = (assignment) => {
    setActiveAssignmentId(assignment.id)
    setSubmissionFilter('all')
    setSelectedSubmission(null)
    setShowSubmissionsModal(true)
  }

  const handleDeleteAssignment = (assignmentId) => {
    const shouldDelete = window.confirm('Delete this assignment? This cannot be undone.')
    if (!shouldDelete) return
    setAssignments((current) => current.filter((item) => item.id !== assignmentId))
  }

  const handleEditAssignment = (assignment) => {
    setEditingAssignment(assignment)
    setShowAssignmentForm(true)
  }

  const handleDeleteResource = (resourceId) => {
    const shouldDelete = window.confirm('Delete this resource? This cannot be undone.')
    if (!shouldDelete) return
    setResources((current) => current.filter((item) => item.id !== resourceId))
  }

  const handleEditResource = (resource) => {
    setEditingResource(resource)
    setShowResourceForm(true)
  }

  const handleDeleteAnnouncement = (announcementId) => {
    const shouldDelete = window.confirm('Delete this announcement? This cannot be undone.')
    if (!shouldDelete) return
    setAnnouncements((current) => current.filter((item) => item.id !== announcementId))
  }

  const handleEditAnnouncement = (announcement) => {
    setEditingAnnouncement(announcement)
    setShowAnnouncementForm(true)
  }

  const activeAssignment = assignments.find((item) => item.id === activeAssignmentId)
  const submissionsForActive = activeAssignmentId ? (classSubmissions?.[activeAssignmentId] || {}) : {}
  const rosterWithStatus = activeAssignmentId
    ? studentsList.map((student) => ({
      ...student,
      submission: submissionsForActive[student.studentId],
    }))
    : []
  const filteredRoster = rosterWithStatus.filter((student) => {
    if (submissionFilter === 'submitted') return Boolean(student.submission)
    if (submissionFilter === 'not-submitted') return !student.submission
    return true
  })

  useEffect(() => {
    if (!assignmentId || user?.role !== 'faculty') return
    const target = assignments.find((item) => String(item.id) === String(assignmentId))
    if (target) {
      handleOpenSubmissions(target)
    }
  }, [assignmentId, assignments, user?.role])

  const renderStream = () => (
    <div className="stream-content">
      {filteredStream.length === 0 ? (
        <div className="empty-state-card compact">
          <h2>No announcements found</h2>
          <p>Try a different search term or clear the search field.</p>
        </div>
      ) : filteredStream.map(item => (
        <div key={item.id} className="stream-item">
          <div className="stream-icon">
            {item.type === 'exam' ? <i className="fa-solid fa-file-alt"></i> : item.type === 'class' ? <i className="fa-solid fa-book"></i> : item.type === 'assignment' ? <i className="fa-solid fa-clipboard"></i> : <i className="fa-solid fa-bell"></i>}
          </div>
          <div className="stream-body">
            <h3 className="stream-title">{item.title}</h3>
            <p className="stream-description">{item.description}</p>
            <span className="stream-time">{item.timeAgo}</span>
            {user?.role === 'faculty' && (
              <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                <button className="download-btn" type="button" onClick={() => handleEditAnnouncement(item)}>Edit</button>
                <button className="cancel-button" type="button" onClick={() => handleDeleteAnnouncement(item.id)}>Delete</button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )

  const renderNotes = () => (
    <div className="notes-content">
      {filteredResources.length === 0 ? (
        <div className="empty-state-card compact">
          <h2>No resources found</h2>
          <p>Try another keyword or upload a new resource.</p>
        </div>
      ) : filteredResources.map(note => (
        <div key={note.id} className="note-item">
          <div className="note-icon">📄</div>
          <div className="note-body">
            <h3 className="note-title">{note.title}</h3>
            <p className="note-meta">Uploaded by {note.uploadedBy || 'Faculty'} • {note.uploadDate}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="download-btn">Download</button>
            {user?.role === 'faculty' && (
              <>
                <button className="download-btn" type="button" onClick={() => handleEditResource(note)}>Edit</button>
                <button className="cancel-button" type="button" onClick={() => handleDeleteResource(note.id)}>Delete</button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  )

  const renderDoubts = () => (
    <div className="doubts-content">
      {filteredDoubts.length === 0 ? (
        <div className="empty-state-card compact">
          <h2>No doubts found</h2>
          <p>Refine your search or ask a new doubt.</p>
        </div>
      ) : filteredDoubts.map(doubt => (
        <div
          key={doubt.id}
          className="question-card"
          onClick={() => navigate(`/class-doubt/${currentClassroomId}/${doubt.id}`, { state: { returnTo: `/classroom/${currentClassroomId}` } })}
        >
          <div className="question-body">
            <h1 className="question-title">{doubt.title}</h1>
            <p className="question-description">{doubt.description}</p>

            <div className="doubt-reaction-row">
              <button className="doubt-reaction-btn" type="button" onClick={(event) => handleDoubtLike(event, doubt.id)}>
                👍 {getDoubtLikes(doubt)}
              </button>
              <button className="doubt-reaction-btn" type="button" onClick={(event) => handleDoubtDislike(event, doubt.id)}>
                👎 {getDoubtDislikes(doubt)}
              </button>
            </div>
            
            <div className="question-meta">
              <span>Asked by {doubt.askedBy} • {doubt.timeAgo}</span>
              {doubt.resolved && <span className="resolved-badge">✓ Resolved</span>}
            </div>
          </div>
        </div>
      ))}
      
      <div className="ask-doubt-section">
        <button className="ask-doubt-btn" onClick={() => navigate(`/ask-doubt/${currentClassroomId}`)}>Ask a Doubt</button>
      </div>
    </div>
  )

  return (
    <div className="classroom-detail-page">
      <div className="classroom-content">
        <div className="back-button-container">
            <button onClick={() => navigate(location.state?.from || (user.role === 'faculty' ? '/faculty-classes' : '/my-courses'))} className="back-button">
              ← Back
            </button>
          </div>

        <div className="classroom-info">
          <h1 className="classroom-title">{classInfo.name}</h1>
          <div className="classroom-meta">
            <span>{classInfo.instructor}</span>
            <span>•</span>
            <span>{classInfo.semester}</span>
            <span>•</span>
            <span>{classInfo.students} students</span>
          </div>
          {user && user.role === 'faculty' && (
            <div style={{marginTop:16, display:'flex', gap:12}}>
              <button className="download-btn" onClick={() => setEditOpen(true)}>Edit Class</button>
            </div>
          )}
        </div>

        <div className="tabs-container">
          {/* updated tab markup from user request */}
          <div className="class-tabs">
            <button
              className={activeTab === "stream" ? "active" : ""}
              onClick={() => setActiveTab("stream")}
            >
              Stream
            </button>

            <button
              className={activeTab === "assignments" ? "active" : ""}
              onClick={() => setActiveTab("assignments")}
            >
              Assignments
            </button>

            <button
              className={activeTab === "resources" ? "active" : ""}
              onClick={() => setActiveTab("resources")}
            >
              Resources
            </button>

            <button
              className={activeTab === "doubts" ? "active" : ""}
              onClick={() => setActiveTab("doubts")}
            >
              Doubts
            </button>
          </div>

          <div className="tab-content">
            {activeTab === "stream" && (
              <div>
                {user && user.role === 'faculty' && (
                  <div style={{display:'flex', justifyContent:'flex-end', marginBottom:12}}>
                    <button className="download-btn" onClick={() => { setEditingAnnouncement(null); setShowAnnouncementForm(true) }}>Post Announcement</button>
                  </div>
                )}
                {renderStream()}
              </div>
            )}

            {activeTab === "assignments" && (
              <div>
                {user && user.role === 'faculty' && (
                  <div style={{display:'flex', justifyContent:'flex-end', marginBottom:12}}>
                    <button className="download-btn" onClick={() => { setEditingAssignment(null); setShowAssignmentForm(true) }}>Add Assignment</button>
                  </div>
                )}

                <div className="assignment-list">
                  {assignments.length === 0 ? (
                    <div className="empty-state-card compact">
                      <h2>No assignments yet</h2>
                      <p>Assignments posted by faculty will appear here.</p>
                    </div>
                  ) : assignments.map(a => {
                    const submission = classSubmissions?.[a.id]?.[currentUserId]
                    const isEditingSubmission = Boolean(editingSubmissionByAssignment[a.id])
                    const submissionsForAssignment = classSubmissions?.[a.id] || {}
                    const submittedCount = studentsList.filter((student) => Boolean(submissionsForAssignment[student.studentId])).length
                    const totalStudents = studentsList.length
                    const remainingCount = Math.max(totalStudents - submittedCount, 0)
                    return (
                      <div
                        key={a.id}
                        className="assignment-card"
                        onClick={user?.role === 'faculty' ? () => handleOpenSubmissions(a) : undefined}
                        style={user?.role === 'faculty' ? { cursor: 'pointer' } : undefined}
                      >
                        <div className="assignment-header">
                          <div>
                            <h4 className="assignment-title">{a.title}</h4>
                            <p className="assignment-desc">{a.description}</p>
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            {user?.role === 'faculty' && (
                              <>
                                <button className="download-btn" type="button" onClick={(event) => { event.stopPropagation(); handleOpenSubmissions(a) }}>Submissions</button>
                                <button className="download-btn" type="button" onClick={(event) => { event.stopPropagation(); handleEditAssignment(a) }}>Edit</button>
                                <button className="cancel-button" type="button" onClick={(event) => { event.stopPropagation(); handleDeleteAssignment(a.id) }}>Delete</button>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="assignment-meta">
                          <span className="assignment-due">Due Date: {a.dueDate || 'TBD'}</span>
                          {a.fileName && <span className="assignment-file">Attachment: {a.fileName}</span>}
                          {user?.role === 'faculty' && (
                            <>
                              <span className="assignment-file">Submissions: {submittedCount}/{studentsList.length}</span>
                              <span className={`assignment-status ${submittedCount === totalStudents && totalStudents > 0 ? 'submitted' : 'pending'}`}>
                                {submittedCount === totalStudents && totalStudents > 0 ? 'Submitted' : `${remainingCount} students left`}
                              </span>
                            </>
                          )}
                        </div>

                        {user?.role === 'student' && (
                          <div className="assignment-submit">
                            {!submission && (
                              <>
                                <label className="form-label">Upload Assignment (required)</label>
                                <input
                                  type="file"
                                  className="form-file"
                                  onChange={(e) => handleDraftChange(a.id, 'file', e.target.files?.[0] || null)}
                                />
                                <label className="form-label">Note (optional)</label>
                                <textarea
                                  className="description-textarea"
                                  rows={3}
                                  placeholder="Add a short note for your faculty..."
                                  value={submissionDrafts[a.id]?.note || ''}
                                  onChange={(e) => handleDraftChange(a.id, 'note', e.target.value)}
                                />
                                <div className="assignment-actions">
                                  <button className="post-button" onClick={() => handleSubmitAssignment(a.id)}>
                                    Submit Assignment
                                  </button>
                                </div>
                              </>
                            )}

                            {submission && !isEditingSubmission && (
                              <div className="assignment-actions">
                                <span className="assignment-status submitted">Already Submitted</span>
                                {submission.edited && <span className="assignment-status edited">Edited</span>}
                                <button className="download-btn" type="button" onClick={() => handleEditSubmissionStart(a.id)}>
                                  Edit Submission
                                </button>
                                <span className="assignment-submitted">Submitted file: {submission.fileName}</span>
                              </div>
                            )}

                            {submission && isEditingSubmission && (
                              <>
                                <label className="form-label">Re-upload Assignment</label>
                                <input
                                  type="file"
                                  className="form-file"
                                  onChange={(e) => handleDraftChange(a.id, 'file', e.target.files?.[0] || null)}
                                />
                                <label className="form-label">Update Note (optional)</label>
                                <textarea
                                  className="description-textarea"
                                  rows={3}
                                  placeholder="Update your note for faculty..."
                                  value={submissionDrafts[a.id]?.note ?? submission.note ?? ''}
                                  onChange={(e) => handleDraftChange(a.id, 'note', e.target.value)}
                                />
                                <div className="assignment-actions">
                                  <button className="post-button" onClick={() => handleSubmitAssignment(a.id, { isEdit: true })}>
                                    Save Submission
                                  </button>
                                  <button className="cancel-button" type="button" onClick={() => handleEditSubmissionCancel(a.id)}>
                                    Cancel
                                  </button>
                                </div>
                              </>
                            )}
                            {formErrors.submission && <p className="field-error">{formErrors.submission}</p>}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {activeTab === "resources" && (
              <div>
                {user && user.role === 'faculty' && (
                  <div style={{display:'flex', justifyContent:'flex-end', marginBottom:12}}>
                    <button className="download-btn" onClick={() => { setEditingResource(null); setShowResourceForm(true) }}>Upload Resource</button>
                  </div>
                )}

                {renderNotes()}
              </div>
            )}

            {activeTab === 'doubts' && renderDoubts()}
          </div>
        </div>
      </div>

      {editOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:900}}>
            <h3>Edit Class</h3>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
              <div>
                <label className="form-label">Class Name</label>
                <input id="editName" className="title-input" defaultValue={classInfo.name} />
              </div>
              <div>
                <label className="form-label">Semester / Course Info</label>
                <input id="editSem" className="title-input" defaultValue={classInfo.semester} />
              </div>
            </div>

            <div style={{marginTop:12}}>
              <label className="form-label">Description</label>
              <textarea id="editDesc" className="description-textarea" rows={4} defaultValue={classInfo.description || ''} />
            </div>

            <div style={{marginTop:16}}>
              <h4>Students Enrolled</h4>
              <div style={{maxHeight:200, overflowY:'auto', border:'1px solid #eee', borderRadius:8, padding:8}}>
                {studentsList.map(s => (
                  <div key={s.id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 8px'}}>
                    <div>
                      <div style={{fontWeight:600}}>{s.name}</div>
                      <div className="meta-faint">{s.studentId}</div>
                    </div>
                    <div style={{display:'flex', gap:8}}>
                      <button className="cancel-button" onClick={() => setStudentsList(studentsList.filter(x => x.id !== s.id))}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{display:'flex', gap:8, marginTop:8}}>
                <input id="newStudentName" className="title-input" placeholder="Student name" />
                <input id="newStudentId" className="title-input" placeholder="Student ID (10 digits)" maxLength={10} inputMode="numeric" />
                <button className="post-button" onClick={() => {
                  const name = document.getElementById('newStudentName')?.value || ''
                  const sid = document.getElementById('newStudentId')?.value || ''
                  const trimmedName = name.trim()
                  const trimmedId = sid.trim()
                  if (!trimmedName || !trimmedId) {
                    setFormErrors((current) => ({ ...current, editStudent: 'Enter name and student ID' }))
                    return
                  }
                  if (!/^\d{10}$/.test(trimmedId)) {
                    setFormErrors((current) => ({ ...current, editStudent: 'Student ID must be exactly 10 digits' }))
                    return
                  }
                  if (studentsList.some((student) => String(student.id) === trimmedId)) {
                    setFormErrors((current) => ({ ...current, editStudent: 'Student already exists' }))
                    return
                  }
                  const newS = { id: trimmedId, name: trimmedName, studentId: trimmedId }
                  setStudentsList([newS, ...studentsList])
                  setFormErrors((current) => ({ ...current, editStudent: '' }))
                  document.getElementById('newStudentName').value = ''
                  document.getElementById('newStudentId').value = ''
                }}>Add</button>
              </div>
              {formErrors.editStudent && <p className="field-error">{formErrors.editStudent}</p>}
            </div>

            <div style={{display:'flex', justifyContent:'flex-end', gap:8, marginTop:16}}>
              <button className="cancel-button" onClick={() => { setEditOpen(false); setFormErrors((current) => ({ ...current, editClass: '', editStudent: '' })) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const name = document.getElementById('editName')?.value || ''
                const sem = document.getElementById('editSem')?.value || ''
                const desc = document.getElementById('editDesc')?.value || ''
                if (!name.trim()) {
                  setFormErrors((current) => ({ ...current, editClass: 'Class name required' }))
                  return
                }
                setClassInfo({...classInfo, name, semester: sem, description: desc, students: studentsList.length})
                setFormErrors((current) => ({ ...current, editClass: '' }))
                setEditOpen(false)
              }}>Save Changes</button>
            </div>
            {formErrors.editClass && <p className="field-error">{formErrors.editClass}</p>}
          </div>
        </div>
      )}

      {showAnnouncementForm && user && user.role === 'faculty' && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:700}}>
            <h3>Post Announcement</h3>
            <textarea
              placeholder="Write announcement..."
              rows={4}
              className="description-textarea"
              id="announcementText"
              key={editingAnnouncement?.id || 'new-announcement'}
              defaultValue={editingAnnouncement?.description || ''}
            />
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
              <button className="cancel-button" onClick={() => { setShowAnnouncementForm(false); setEditingAnnouncement(null); setFormErrors((current) => ({ ...current, announcement: '' })) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const el = document.getElementById('announcementText')
                const text = el?.value || ''
                if (!text.trim()) {
                  setFormErrors((current) => ({ ...current, announcement: 'Enter announcement' }))
                  return
                }
                if (editingAnnouncement) {
                  setAnnouncements((current) =>
                    current.map((item) => item.id === editingAnnouncement.id
                      ? { ...item, title: text.slice(0, 60), description: text, edited: true }
                      : item
                    )
                  )
                } else {
                  setAnnouncements([{ id: Date.now(), title: text.slice(0,60), description: text, timeAgo: 'Just now', type: 'announcement' }, ...announcements])
                }
                setEditingAnnouncement(null)
                setFormErrors((current) => ({ ...current, announcement: '' }))
                setShowAnnouncementForm(false)
              }}>{editingAnnouncement ? 'Save' : 'Post'}</button>
            </div>
            {formErrors.announcement && <p className="field-error">{formErrors.announcement}</p>}
          </div>
        </div>
      )}

      {showAssignmentForm && user && user.role === 'faculty' && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:700}}>
            <h3>{editingAssignment ? 'Edit Assignment' : 'Create Assignment'}</h3>
            <input
              id="assignTitle"
              className="title-input"
              placeholder="Title"
              key={`assign-title-${editingAssignment?.id || 'new'}`}
              defaultValue={editingAssignment?.title || ''}
            />
            <textarea
              id="assignDesc"
              className="description-textarea"
              placeholder="Description"
              rows={4}
              key={`assign-desc-${editingAssignment?.id || 'new'}`}
              defaultValue={editingAssignment?.description || ''}
            />
            <label className="form-label" style={{marginTop:8}}>Due Date</label>
            <input
              id="assignDue"
              type="date"
              className="title-input"
              style={{marginTop:8}}
              key={`assign-due-${editingAssignment?.id || 'new'}`}
              defaultValue={editingAssignment?.dueDate || ''}
            />
            <label className="form-label" style={{marginTop:8}}>Attach File</label>
            <input id="assignFile" type="file" className="form-file" />
            {editingAssignment?.fileName && (
              <div className="meta-faint" style={{marginTop:8}}>Current file: {editingAssignment.fileName}</div>
            )}
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
              <button className="cancel-button" onClick={() => { setShowAssignmentForm(false); setEditingAssignment(null); setFormErrors((current) => ({ ...current, assignment: '' })) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const title = document.getElementById('assignTitle')?.value || ''
                const desc = document.getElementById('assignDesc')?.value || ''
                const due = document.getElementById('assignDue')?.value || ''
                const file = document.getElementById('assignFile')?.files?.[0]
                if (!title.trim()) {
                  setFormErrors((current) => ({ ...current, assignment: 'Enter title' }))
                  return
                }
                if (editingAssignment) {
                  setAssignments((current) => current.map((item) =>
                    item.id === editingAssignment.id
                      ? { ...item, title, description: desc, dueDate: due, fileName: file?.name || item.fileName }
                      : item
                  ))
                } else {
                  setAssignments([{ id: Date.now(), title, description: desc, dueDate: due, fileName: file?.name || '' }, ...assignments])
                }
                setEditingAssignment(null)
                setFormErrors((current) => ({ ...current, assignment: '' }))
                setShowAssignmentForm(false)
              }}>{editingAssignment ? 'Save' : 'Create'}</button>
            </div>
            {formErrors.assignment && <p className="field-error">{formErrors.assignment}</p>}
          </div>
        </div>
      )}

      {showResourceForm && user && user.role === 'faculty' && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:700}}>
            <h3>{editingResource ? 'Edit Resource' : 'Upload Resource'}</h3>
            <input
              id="resTitle"
              className="title-input"
              placeholder="Title"
              key={`res-title-${editingResource?.id || 'new'}`}
              defaultValue={editingResource?.title || ''}
            />
            <input
              id="resLink"
              className="title-input"
              placeholder="External link (optional)"
              style={{marginTop:8}}
              key={`res-link-${editingResource?.id || 'new'}`}
              defaultValue={editingResource?.link || ''}
            />
            <textarea
              id="resDesc"
              className="description-textarea"
              placeholder="Description"
              rows={3}
              key={`res-desc-${editingResource?.id || 'new'}`}
              defaultValue={editingResource?.description || ''}
            />
            <input id="resFile" type="file" style={{marginTop:8}} />
            {editingResource?.fileName && (
              <div className="meta-faint" style={{marginTop:8}}>Current file: {editingResource.fileName}</div>
            )}
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
              <button className="cancel-button" onClick={() => { setShowResourceForm(false); setEditingResource(null); setFormErrors((current) => ({ ...current, resource: '' })) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const title = document.getElementById('resTitle')?.value || ''
                const link = document.getElementById('resLink')?.value || ''
                const desc = document.getElementById('resDesc')?.value || ''
                const file = document.getElementById('resFile')?.files?.[0]
                if (!title.trim()) {
                  setFormErrors((current) => ({ ...current, resource: 'Enter title' }))
                  return
                }
                if (editingResource) {
                  setResources((current) => current.map((item) =>
                    item.id === editingResource.id
                      ? { ...item, title, link, description: desc, fileName: file?.name || item.fileName }
                      : item
                  ))
                } else {
                  setResources([{ id: Date.now(), title, link, description: desc, fileName: file?.name || '', uploadDate: 'Just now', uploadedBy: displayName }, ...resources])
                }
                setEditingResource(null)
                setFormErrors((current) => ({ ...current, resource: '' }))
                setShowResourceForm(false)
              }}>{editingResource ? 'Save' : 'Upload'}</button>
            </div>
            {formErrors.resource && <p className="field-error">{formErrors.resource}</p>}
          </div>
        </div>
      )}

      {showSubmissionsModal && user?.role === 'faculty' && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:900}}>
            <h3>Assignment Submissions</h3>
            <div className="meta-faint" style={{marginBottom:12}}>
              {activeAssignment ? activeAssignment.title : 'Select an assignment'}
            </div>

            <div style={{display:'flex', gap:8, flexWrap:'wrap', marginBottom:12}}>
              <button
                className="download-btn"
                type="button"
                onClick={() => setSubmissionFilter('all')}
                style={submissionFilter === 'all' ? { background: '#d32f2f', color: '#fff' } : undefined}
              >
                All
              </button>
              <button
                className="download-btn"
                type="button"
                onClick={() => setSubmissionFilter('submitted')}
                style={submissionFilter === 'submitted' ? { background: '#d32f2f', color: '#fff' } : undefined}
              >
                Submitted
              </button>
              <button
                className="download-btn"
                type="button"
                onClick={() => setSubmissionFilter('not-submitted')}
                style={submissionFilter === 'not-submitted' ? { background: '#d32f2f', color: '#fff' } : undefined}
              >
                Not Submitted
              </button>
            </div>

            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
              <div style={{maxHeight:320, overflowY:'auto', border:'1px solid #eee', borderRadius:8}}>
                {filteredRoster.length === 0 ? (
                  <div className="empty-state-card compact" style={{margin:12}}>
                    <h2>No students found</h2>
                    <p>Try another filter or add students to the class.</p>
                  </div>
                ) : filteredRoster.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => setSelectedSubmission(student.submission
                      ? { ...student.submission, studentName: student.name, studentId: student.studentId }
                      : { studentName: student.name, studentId: student.studentId, missing: true }
                    )}
                    style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 12px', borderBottom:'1px solid #f2f2f2', cursor:'pointer'}}
                  >
                    <div>
                      <div style={{fontWeight:600}}>{student.name}</div>
                      <div className="meta-faint">{student.studentId}</div>
                    </div>
                    <div style={{fontWeight:600, color: student.submission ? '#1b5e20' : '#9c1a1a'}}>
                      {student.submission ? 'Submitted' : 'Not Submitted'}
                      {student.submission?.edited && <span style={{marginLeft:6}}>• Edited</span>}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{border:'1px solid #eee', borderRadius:8, padding:12}}>
                {!selectedSubmission && (
                  <div className="empty-state-card compact">
                    <h2>Select a student</h2>
                    <p>Click a student to view their submission details.</p>
                  </div>
                )}
                {selectedSubmission && selectedSubmission.missing && (
                  <div>
                    <h4 style={{marginBottom:8}}>No submission yet</h4>
                    <p className="meta-faint">{selectedSubmission.studentName} has not uploaded a file.</p>
                  </div>
                )}
                {selectedSubmission && !selectedSubmission.missing && (
                  <div>
                    <h4 style={{marginBottom:8}}>Submission Details</h4>
                    <div style={{marginBottom:6}}><strong>Student:</strong> {selectedSubmission.studentName}</div>
                    <div style={{marginBottom:6}}><strong>Student ID:</strong> {selectedSubmission.studentId}</div>
                    <div style={{marginBottom:6}}><strong>File:</strong> {selectedSubmission.fileName}</div>
                    <div style={{marginBottom:6}}><strong>Status:</strong> {selectedSubmission.edited ? 'Submitted (Edited)' : 'Submitted'}</div>
                    {selectedSubmission.note && (
                      <div style={{marginBottom:6}}><strong>Note:</strong> {selectedSubmission.note}</div>
                    )}
                    {selectedSubmission.submittedAt && (
                      <div className="meta-faint">Submitted: {new Date(selectedSubmission.submittedAt).toLocaleString()}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div style={{display:'flex', justifyContent:'flex-end', gap:8, marginTop:16}}>
              <button className="cancel-button" type="button" onClick={() => { setShowSubmissionsModal(false); setSelectedSubmission(null) }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClassroomDetail