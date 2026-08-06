import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import { loadClasses } from '../../utils/classesStore'
import { classData, doubtsData } from '../../utils/doubtsData'
import './Notification.css'

function FacultyDoubts({ user }) {
  const navigate = useNavigate()
  const location = useLocation()
  const identity = getIdentityFromEmail(user?.email || '')
  const displayName = identity.name || user?.name || 'Faculty'

  const facultyClasses = useMemo(() => loadClasses(), [])
  const classOptions = facultyClasses.length ? facultyClasses : Object.keys(doubtsData).map((id) => ({ id: Number(id) }))

  const [selectedClassId, setSelectedClassId] = useState('all')
  const [expandedKey, setExpandedKey] = useState(null)
  const [draftByKey, setDraftByKey] = useState({})
  const [errorByKey, setErrorByKey] = useState({})
  const [localAnswersByKey, setLocalAnswersByKey] = useState({})

  const classIdList = useMemo(() => {
    if (selectedClassId === 'all') return classOptions.map((c) => Number(c.id))
    return [Number(selectedClassId)]
  }, [classOptions, selectedClassId])

  const grouped = useMemo(() => {
    return classIdList
      .map((cid) => {
        const label = classData[cid]?.name || `Classroom ${cid}`
        const doubts = (doubtsData[cid] || []).map((d) => {
          const key = `${cid}:${d.id}`
          const extraAnswers = localAnswersByKey[key] || []
          return { ...d, _key: key, _classId: cid, answers: [...(d.answers || []), ...extraAnswers] }
        })
        return { classId: cid, label, doubts }
      })
      .filter((g) => g.doubts.length)
  }, [classIdList, localAnswersByKey])

  return (
    <div className="notification-page">
      <div className="notification-content">
        <button className="back-button" onClick={() => navigate(location.state?.from || '/faculty-classes')}>
          ← Back
        </button>

        <div className="notification-header">
          <h1 className="notification-title">Student Doubts</h1>
          <div className="notification-filters">
            <select
              className="filter-btn"
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value)
                setExpandedKey(null)
              }}
            >
              <option value="all">All classes</option>
              {classOptions.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {classData[c.id]?.name || c.name || `Classroom ${c.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="notification-list">
          {grouped.length === 0 ? (
            <div className="empty-state-card compact">
              <h2>No doubts found</h2>
              <p>Create a class or open classroom doubts to see items here.</p>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.classId} style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 10 }}>{group.label}</div>
                {group.doubts.map((d) => {
                  const isOpen = expandedKey === d._key
                  const draft = draftByKey[d._key] || ''
                  const error = errorByKey[d._key] || ''
                  return (
                    <div
                      key={d._key}
                      className="notification-item"
                      onClick={() => setExpandedKey(isOpen ? null : d._key)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="notification-icon">
                        <i className="fa-solid fa-circle-question"></i>
                      </div>
                      <div className="notification-body">
                        <h3 className="notification-title-text">{d.title}</h3>
                        <p className="notification-message">{d.description}</p>
                        <div className="notification-time">
                          Asked by {d.askedBy} • {d.timeAgo}
                        </div>

                        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button
                            className="action-btn"
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/classroom/${group.classId}`, { state: { openTab: 'doubts', from: '/faculty-doubts' } })
                            }}
                          >
                            Open in classroom
                          </button>
                          <button
                            className="action-btn"
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/class-doubt/${group.classId}/${d.id}`, { state: { returnTo: '/faculty-doubts' } })
                            }}
                          >
                            View thread
                          </button>
                        </div>

                        {isOpen && (
                          <div style={{ marginTop: 12 }}>
                            <div style={{ fontWeight: 700, marginBottom: 8 }}>
                              Answers ({d.answers?.length || 0})
                            </div>
                            <div style={{ display: 'grid', gap: 10 }}>
                              {(d.answers || []).map((a) => (
                                <div key={a.id} style={{ borderTop: '1px solid #f3f4f6', paddingTop: 10 }}>
                                  <div style={{ fontWeight: 600 }}>
                                    {a.author} {a.isTeacher ? '• Faculty' : ''}
                                  </div>
                                  <div style={{ color: '#6b7280', fontSize: 13 }}>{a.timeAgo}</div>
                                  <div style={{ marginTop: 6 }}>{a.content}</div>
                                </div>
                              ))}
                            </div>

                            <div style={{ marginTop: 12 }}>
                              <label className="form-label">Your answer</label>
                              <textarea
                                className="description-textarea"
                                rows={3}
                                value={draft}
                                onChange={(e) => {
                                  setDraftByKey((cur) => ({ ...cur, [d._key]: e.target.value }))
                                  if (error) {
                                    setErrorByKey((cur) => ({ ...cur, [d._key]: '' }))
                                  }
                                }}
                                placeholder="Write a short answer..."
                              />
                              {error && <p className="field-error">{error}</p>}
                              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8, gap: 8 }}>
                                <button
                                  className="cancel-button"
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setDraftByKey((cur) => ({ ...cur, [d._key]: '' }))
                                    setErrorByKey((cur) => ({ ...cur, [d._key]: '' }))
                                  }}
                                >
                                  Clear
                                </button>
                                <button
                                  className="post-button"
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!draft.trim()) {
                                      setErrorByKey((cur) => ({ ...cur, [d._key]: 'Please enter an answer' }))
                                      return
                                    }
                                    const nextAnswer = {
                                      id: Date.now(),
                                      content: draft.trim(),
                                      author: displayName,
                                      timeAgo: 'Just now',
                                      upvotes: 0,
                                      isTeacher: true,
                                    }
                                    setLocalAnswersByKey((cur) => ({
                                      ...cur,
                                      [d._key]: [...(cur[d._key] || []), nextAnswer],
                                    }))
                                    setDraftByKey((cur) => ({ ...cur, [d._key]: '' }))
                                    setErrorByKey((cur) => ({ ...cur, [d._key]: '' }))
                                  }}
                                >
                                  Post Answer
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default FacultyDoubts

