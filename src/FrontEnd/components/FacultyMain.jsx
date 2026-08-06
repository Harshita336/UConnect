import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import { loadClasses, saveClasses } from '../../utils/classesStore'
import { addResourceToClasses } from '../../utils/resourcesStore'
import './FacultyDashboard.css'

function FacultyMain({ user }) {
  const navigate = useNavigate();
  const identity = getIdentityFromEmail(user?.email || '');
  const displayName = identity.name || user?.name || 'User';
  const [facultyClasses, setFacultyClasses] = useState(() => loadClasses())
  const [showNotesModal, setShowNotesModal] = useState(false)
  const [selectedClassIds, setSelectedClassIds] = useState([])
  const [quickActionError, setQuickActionError] = useState('')
  const [notesError, setNotesError] = useState('')

  const [quickActions] = useState([
    {
      id: 1,
      title: "Manage Classes",
      description: "Create and edit classes",
      icon: "🗂️"
    },
    {
      id: 2,
      title: "Upload Notes",
      description: "Study materials",
      icon: "📤"
    },
    {
      id: 3,
      title: "View Student Doubts",
      description: "Pending: 12",
      icon: "❓"
    }
  ])

  const [recentActivity] = useState([
    {
      id: 1,
      type: 'doubt',
      classroomId: 1,
      doubtId: 1,
      title: 'New doubt posted in class',
      description: 'DSA G-17 — Segment Trees',
      time: '5 min ago'
    },
    {
      id: 2,
      type: 'assignment',
      classroomId: 1,
      assignmentId: 1,
      title: 'Student submitted assignment',
      description: 'DSA G-18 — 42 students submitted',
      time: '2 hours ago'
    },
    {
      id: 3,
      type: 'resource',
      classroomId: 1,
      title: 'New resource uploaded',
      description: 'Operating Systems — CPU Scheduling notes',
      time: '1 day ago'
    }
  ])

  const totalStudents = facultyClasses.reduce(
    (sum, classItem) => sum + (Number(classItem.students) || 0),
    0,
  )

  const handleQuickActionClick = (actionId) => {
    if (actionId === 1) {
      navigate('/manage-classes')
      return
    }
    if (actionId === 2) {
      setQuickActionError('')
      setShowNotesModal(true)
      return
    }
    if (actionId === 3) {
      navigate('/faculty-doubts', { state: { from: '/faculty-classes' } })
    }
  }

  useEffect(() => {
    saveClasses(facultyClasses)
  }, [facultyClasses])

  return (
    <div className="faculty-dashboard">
      <div className="faculty-content">
        <div className="faculty-layout">
          <div className="faculty-main">
            <div className="faculty-section">
              <div className="faculty-section-header">
                <div>
                  <h2 className="faculty-section-title">My Classrooms</h2>
                  <p className="faculty-section-subtitle">
                    Track classes, materials, and student engagement from one place.
                  </p>
                </div>
                <button type="button" className="faculty-section-link" onClick={() => navigate('/manage-classes')}>
                  Manage Classes
                </button>
              </div>
              <div className="faculty-overview-stats">
                <div className="faculty-overview-chip">
                  <span className="faculty-chip-label">Active Classes</span>
                  <strong className="faculty-chip-value">{facultyClasses.length}</strong>
                </div>
                <div className="faculty-overview-chip">
                  <span className="faculty-chip-label">Total Students</span>
                  <strong className="faculty-chip-value">{totalStudents}</strong>
                </div>
              </div>
              <div className="faculty-classes-list">
                {facultyClasses.length ? facultyClasses.map(classItem => (
                  <div key={classItem.id} className="faculty-class-card" onClick={() => navigate(`/classroom/${classItem.id}`)}>
                    <div className="faculty-class-info">
                      <div className="faculty-class-icon">📚</div>
                      <div className="faculty-class-details">
                        <div className="faculty-class-header">
                          <h3 className="faculty-class-name">{classItem.name}</h3>
                          <span className="faculty-class-tag">{classItem.group || classItem.semester || 'Classroom'}</span>
                        </div>
                        <p className="faculty-class-meta">{classItem.description || classItem.semester || 'No class description available yet.'}</p>
                      </div>
                    </div>
                    <div className="faculty-class-footer">
                      <div className="faculty-student-count">
                        👥 {classItem.students || 0} students
                      </div>
                      <span className="faculty-open-link">Open →</span>
                    </div>
                  </div>
                )) : (
                  <div className="faculty-empty-state">
                    No classrooms found. Create a class to get started.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="faculty-sidebar">
            <div className="faculty-quick-actions">
              <div className="faculty-section-header faculty-section-header-compact">
                <div>
                  <h2 className="faculty-section-title">Quick Actions</h2>
                  <p className="faculty-section-subtitle">
                    Jump into common teaching workflows.
                  </p>
                </div>
              </div>
              <div className="faculty-actions-list">
                {quickActions.map(action => (
                  <button
                    type="button"
                    key={action.id} 
                    className="faculty-action-item" 
                    onClick={() => handleQuickActionClick(action.id)}
                  >
                    <div className={`faculty-action-icon faculty-action-icon-${action.id}`}>{action.icon}</div>
                    <div className="faculty-action-text">
                      <div className="faculty-action-header">
                        <h3 className="faculty-action-title">{action.title}</h3>
                        <span className="faculty-action-arrow">↗</span>
                      </div>
                      <p className="faculty-action-desc">{action.description}</p>
                    </div>
                  </button>
                ))}
              </div>
              {quickActionError && <p className="field-error">{quickActionError}</p>}
            </div>

            <div className="faculty-recent-activity">
              <div className="faculty-section-header faculty-section-header-compact">
                <div>
                  <h2 className="faculty-section-title">Recent Activity</h2>
                </div>
              </div>
              <div className="faculty-activity-list">
                {recentActivity.map(activity => (
                  <div 
                    key={activity.id} 
                    className="faculty-activity-item" 
                    onClick={() => {
                      if (activity.type === 'doubt') {
                        navigate(`/class-doubt/${activity.classroomId}/${activity.doubtId}`, { state: { returnTo: '/faculty-classes' } })
                      } else if (activity.type === 'assignment') {
                        navigate(`/classroom/${activity.classroomId}/assignments/${activity.assignmentId}`)
                      } else if (activity.type === 'resource') {
                        navigate(`/classroom/${activity.classroomId}/resources`)
                      }
                    }}
                  >
                    <h3 className="faculty-activity-title">{activity.title}</h3>
                    <p className="faculty-activity-desc">{activity.description}</p>
                    <span className="faculty-activity-time">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showNotesModal && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:700}}>
            <h3>Upload Notes</h3>
            <input id="notesTitle" className="title-input" placeholder="Title" />
            <textarea id="notesDesc" className="description-textarea" placeholder="Description" rows={4} />
            <label className="form-label" style={{marginTop:8}}>Attach File</label>
            <input id="notesFile" type="file" className="form-file" />

            <div style={{marginTop:12}}>
              <h4>Select Classes</h4>
              <div style={{display:'grid', gap:8, maxHeight:180, overflowY:'auto', border:'1px solid #eee', borderRadius:8, padding:8}}>
                {facultyClasses.map((classItem) => (
                  <label key={classItem.id} style={{display:'flex', gap:8, alignItems:'center'}}>
                    <input
                      type="checkbox"
                      checked={selectedClassIds.includes(classItem.id)}
                      onChange={(event) => {
                        const checked = event.target.checked
                        setSelectedClassIds((current) =>
                          checked
                            ? [...current, classItem.id]
                            : current.filter((id) => id !== classItem.id)
                        )
                      }}
                    />
                    <span>{classItem.name} — {classItem.group || classItem.semester}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:12}}>
              <button className="cancel-button" onClick={() => { setShowNotesModal(false); setSelectedClassIds([]); setNotesError('') }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const title = document.getElementById('notesTitle')?.value || ''
                const desc = document.getElementById('notesDesc')?.value || ''
                const file = document.getElementById('notesFile')?.files?.[0]
                if (!title.trim()) {
                  setNotesError('Enter title')
                  return
                }
                if (!selectedClassIds.length) {
                  setNotesError('Select at least one class')
                  return
                }
                const resource = {
                  id: Date.now(),
                  title: title.trim(),
                  description: desc.trim(),
                  fileName: file?.name || '',
                  uploadDate: 'Just now',
                  uploadedBy: displayName,
                }
                addResourceToClasses(selectedClassIds, resource)
                setShowNotesModal(false)
                setSelectedClassIds([])
                setNotesError('')
              }}>Upload</button>
            </div>
            {notesError && <p className="field-error">{notesError}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

export default FacultyMain