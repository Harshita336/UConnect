import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIdentityFromEmail } from "../../utils/identity";
import { getAdmissionYear, getCurrentSemester, getSemesterLabel } from "../../utils/semester";
import { useAppData } from "../../contexts/AppDataContext";
import "./UserProfile.css";

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5002';

function UserProfile({ user, onLogout }) {
  const navigate = useNavigate();
  const { questions } = useAppData()

  // Set Password state
  const [showSetPassword, setShowSetPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' })
  const [showPw, setShowPw] = useState(false)

  const handleSetPassword = async () => {
    setPasswordMsg({ type: '', text: '' })
    if (!newPassword || !confirmPassword) return setPasswordMsg({ type: 'error', text: 'Please fill both fields' })
    if (newPassword !== confirmPassword) return setPasswordMsg({ type: 'error', text: 'Passwords do not match' })
    if (newPassword.length < 6) return setPasswordMsg({ type: 'error', text: 'Password must be at least 6 characters' })

    setPasswordLoading(true)
    try {
      const res = await fetch(`${BACKEND}/api/auth/set-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: newPassword, confirmPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        setPasswordMsg({ type: 'success', text: '✅ Password saved! You can now log in with email & password.' })
        setNewPassword('')
        setConfirmPassword('')
        setShowSetPassword(false)
      } else {
        setPasswordMsg({ type: 'error', text: data.message || 'Failed to set password' })
      }
    } catch {
      setPasswordMsg({ type: 'error', text: 'Could not connect to server' })
    }
    setPasswordLoading(false)
  }

  const [enrolledClassrooms] = useState([
    { id: 1, name: "Data Structures and Algorithms", instructor: "Dr. Rajesh Verma" },
    { id: 2, name: "Database Management Systems", instructor: "Prof. Anita Desai" },
    { id: 3, name: "Operating Systems", instructor: "Dr. Suresh Nair" },
  ]);

  const [facultyClasses, setFacultyClasses] = useState([
    { id: 1, name: "Data Structures and Algorithms", group: "G-17", semester: "CSE - Semester 3", students: 68, description: "Advanced data structures and algorithms" },
    { id: 2, name: "Data Structures and Algorithms", group: "G-18", semester: "CSE - Semester 3", students: 45, description: "Advanced data structures and algorithms" },
    { id: 3, name: "Data Structures and Algorithms", group: "G-19", semester: "CSE - Semester 3", students: 72, description: "Advanced data structures and algorithms" },
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createClassError, setCreateClassError] = useState('');

  const getUserInfo = () => {
    const identity = getIdentityFromEmail(user?.email || "");
    const admissionYear = getAdmissionYear(user?.startYear) || getAdmissionYear(identity.startYear) || getAdmissionYear(identity.batch) || getAdmissionYear(user?.batch);
    const currentSemester = getCurrentSemester(admissionYear);

    if (user?.role === 'faculty') {
      return {
        role: 'faculty',
        name: identity.name || user?.name || "User",
        email: user?.email || "",
        facultyId: user?.facultyId || `FAC-${identity.id || '0000000000'}`,
        department: user?.department || identity.branch,
        designation: user?.designation || 'Faculty',
        verified: true,
      };
    }

    return {
      role: 'student',
      name: identity.name || user?.name || "User",
      email: user?.email || "",
      studentId: user?.studentId || identity.id || "",
      department: identity.branch,
      batch: identity.batch,
      year: identity.yearLabel,
      semester: getSemesterLabel(currentSemester),
      group: user?.group || "",
      subject: user?.subject || "",
      verified: true,
    };
  };

  const userInfo = getUserInfo();
  const identity = getIdentityFromEmail(user?.email || "");
  const currentUserId = identity.id || user?.studentId || user?.email || userInfo.name

  const userQuestions = questions.filter((q) => String(q.userId) === String(currentUserId))
  const userAnswers = questions.flatMap((q) =>
    (q.answers || [])
      .filter((a) => String(a.userId) === String(currentUserId))
      .map((a) => ({
        id: `${q.id}-${a.id}`,
        questionId: q.id,
        question: q.title,
        upvotes: a.upvotes ?? a.likes ?? 0,
        timeAgo: a.timeAgo,
      }))
  )

  const handleQuestionClick = (questionId) => {
    navigate(`/question/${questionId}`, { state: { from: '/profile' } });
  };

  const handleClassroomClick = (classroomId) => {
    navigate(`/classroom/${classroomId}`, { state: { from: '/profile' } });
  };


  return (
    <div className="profile-page">
      <main className="profile-content">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="back-link">
          ← Back
        </button>

        {/* Profile Card */}
        <section className="profile-card">
          <div className="profile-left">
           <div className="profile-avatar">
  {(userInfo.name || "U").charAt(0).toUpperCase()}
</div>

            <div className="profile-details">
              <div className="name-row">
                <h1 className="profile-name">{userInfo.name}</h1>
                {userInfo.verified && (
                  <span className="verified-pill">🛡️ {user.role === 'faculty' ? 'Verified Faculty' : 'Verified Student'}</span>
                )}
              </div>

              <div className="profile-lines">
                <div className="line strong">{userInfo.department}{userInfo.role === 'student' ? ` • ${userInfo.batch}` : ''}</div>
                {userInfo.role === 'faculty' ? (
                  <>
                    <div className="line">{userInfo.designation}</div>
                    <div className="line">{`Faculty ID: ${userInfo.facultyId}`}</div>
                  </>
                ) : (
                  <>
                    <div className="line">{userInfo.year}</div>
                    <div className="line">{userInfo.semester}</div>
                    <div className="line">{`Student ID: ${userInfo.studentId}`}</div>
                    {userInfo.group && (
                      <div className="line">
                        <span style={{ fontWeight: 600, color: 'var(--accent, #7c6ff7)' }}>Group:</span> {userInfo.group}
                      </div>
                    )}
                    {userInfo.subject && (
                      <div className="line">
                        <span style={{ fontWeight: 600, color: 'var(--accent, #7c6ff7)' }}>Lab Subject:</span> {userInfo.subject}
                      </div>
                    )}
                  </>
                )}
                <div className="line">{userInfo.email}</div>
              </div>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </section>

        {/* Set Password Card */}
        <section style={{
          background: 'var(--card-bg, rgba(255,255,255,0.04))',
          border: '1px solid var(--border, rgba(255,255,255,0.08))',
          borderRadius: 16, padding: '20px 24px', marginBottom: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>🔑 Password Login</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-muted, #888)' }}>
                Set a password to log in without Google OAuth
              </p>
            </div>
            <button
              onClick={() => { setShowSetPassword(v => !v); setPasswordMsg({ type: '', text: '' }) }}
              style={{
                padding: '8px 18px', borderRadius: 8, border: '1px solid var(--accent, #7c6ff7)',
                background: showSetPassword ? 'var(--accent, #7c6ff7)' : 'transparent',
                color: showSetPassword ? '#fff' : 'var(--accent, #7c6ff7)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
              }}
            >
              {showSetPassword ? 'Cancel' : 'Set Password'}
            </button>
          </div>

          {passwordMsg.text && (
            <div style={{
              marginTop: 12, padding: '9px 14px', borderRadius: 8, fontSize: '0.84rem',
              background: passwordMsg.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
              color: passwordMsg.type === 'success' ? '#16a34a' : '#ef4444',
              border: `1px solid ${passwordMsg.type === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.2)'}`,
            }}>
              {passwordMsg.text}
            </div>
          )}

          {showSetPassword && (
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4, color: 'var(--text-muted, #888)' }}>New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 40px 10px 12px', borderRadius: 8, boxSizing: 'border-box',
                    border: '1px solid var(--border, rgba(255,255,255,0.12))',
                    background: 'var(--input-bg, rgba(255,255,255,0.05))',
                    color: 'inherit', fontSize: '0.9rem', outline: 'none',
                  }}
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: 10, top: '62%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-muted,#888)' }}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4, color: 'var(--text-muted, #888)' }}>Confirm Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSetPassword()}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8, boxSizing: 'border-box',
                    border: '1px solid var(--border, rgba(255,255,255,0.12))',
                    background: 'var(--input-bg, rgba(255,255,255,0.05))',
                    color: 'inherit', fontSize: '0.9rem', outline: 'none',
                  }}
                />
              </div>
              <button
                onClick={handleSetPassword}
                disabled={passwordLoading}
                style={{
                  padding: '10px 20px', borderRadius: 8, border: 'none',
                  background: 'var(--accent, #7c6ff7)', color: '#fff',
                  fontWeight: 700, fontSize: '0.9rem', cursor: passwordLoading ? 'not-allowed' : 'pointer',
                  opacity: passwordLoading ? 0.7 : 1,
                }}
              >
                {passwordLoading ? 'Saving...' : 'Save Password'}
              </button>
            </div>
          )}
        </section>

        {/* 2-col layout like screenshot */}
        <section className="grid">
          {/* LEFT column */}
          <div className="col-left">
            <div className="block">
              <h2 className="block-title">Questions Asked ({userQuestions.length})</h2>

              <div className="list">
                {userQuestions.map((q) => (
                  <div key={q.id} className="row-card" onClick={() => handleQuestionClick(q.id)}>
                    <div className="row-title">{q.title}</div>

                    <div className="row-meta">
                      <span className="meta-red">{q.likes ?? 0} upvotes</span>
                      <span className="dot-mid">•</span>
                      <span>{q.answers?.length ?? 0} answers</span>
                      <span className="dot-mid">•</span>
                      <span className="meta-faint">{q.timeAgo}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="block">
              <h2 className="block-title">Answers Given ({userAnswers.length})</h2>

              <div className="list">
                {userAnswers.map((a) => (
                  <div key={a.id} className="row-card" onClick={() => handleQuestionClick(a.questionId)}>
                    <div className="row-title">{a.question}</div>

                    <div className="row-meta">
                      <span className="meta-red">{a.upvotes} upvotes</span>
                      <span className="dot-mid">•</span>
                      <span className="meta-faint">{a.timeAgo}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT column */}
          <div className="col-right">
            <div className="block">
              <h2 className="block-title">
                {user.role === 'faculty' ? `Classes Teaching (${facultyClasses.length})` : `Enrolled Classrooms (${enrolledClassrooms.length})`}
              </h2>

              {user.role === 'faculty' && (
                <div style={{display:'flex', gap:8, marginBottom:8}}>
                  <button className="post-button" onClick={() => { setCreateClassError(''); setShowCreateModal(true) }}>Create New Class</button>
                  <button className="download-btn" onClick={() => navigate('/manage-classes')}>Manage Classes</button>
                </div>
              )}

              <div className="classroom-stack">
                {(user.role === 'faculty' ? facultyClasses : enrolledClassrooms).map((c) => (
                  <div key={c.id} className="classroom-card" onClick={() => handleClassroomClick(c.id)}>
                    <div className="classroom-ico">📖</div>
                    <div className="classroom-text">
                      <div className="classroom-name">{user.role === 'faculty' ? `${c.name} — ${c.group}` : c.name}</div>
                      <div className="classroom-sub">{user.role === 'faculty' ? `${c.semester} • ${c.students} students` : c.instructor}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {showCreateModal && user.role === 'faculty' && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:600}}>
            <h3>Create New Class</h3>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
              <div>
                <label className="form-label">Class Name</label>
                <input id="createName" className="title-input" placeholder="e.g., Data Structures" />
              </div>
              <div>
                <label className="form-label">Subject</label>
                <input id="createSubject" className="title-input" placeholder="e.g., Computer Science" />
              </div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:12}}>
              <div>
                <label className="form-label">Department / Stream</label>
                <input id="createDept" className="title-input" placeholder="e.g., CSE" />
              </div>
              <div>
                <label className="form-label">Semester</label>
                <input id="createSem" className="title-input" placeholder="e.g., Semester 3" />
              </div>
            </div>
            <div style={{marginTop:12}}>
              <label className="form-label">Description (optional)</label>
              <textarea id="createDesc" className="description-textarea" rows={3} placeholder="Class description..." />
            </div>
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:16}}>
              <button className="cancel-button" onClick={() => { setCreateClassError(''); setShowCreateModal(false) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const name = document.getElementById('createName')?.value || ''
                const subject = document.getElementById('createSubject')?.value || ''
                const dept = document.getElementById('createDept')?.value || ''
                const sem = document.getElementById('createSem')?.value || ''
                const desc = document.getElementById('createDesc')?.value || ''
                const normalizedName = name.trim()
                if (!normalizedName) {
                  setCreateClassError('Class name required')
                  return
                }
                const existingSubject = facultyClasses?.[0]?.name?.trim()
                if (existingSubject && normalizedName.toLowerCase() !== existingSubject.toLowerCase()) {
                  setCreateClassError(`One teacher can only have one subject: ${existingSubject}`)
                  return
                }
                const newClass = { id: Date.now(), name: normalizedName, semester: `${dept} - ${sem}`, students: 0, description: desc }
                setFacultyClasses([newClass, ...facultyClasses])
                setShowCreateModal(false)
                setCreateClassError('')
              }}>Create Class</button>
            </div>
            {createClassError && <p className="field-error">{createClassError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserProfile;