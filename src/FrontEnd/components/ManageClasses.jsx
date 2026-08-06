import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './UserProfile.css' // reuse styles
import { loadClasses, saveClasses } from '../../utils/classesStore'

function ManageClasses() {
  const navigate = useNavigate();

  const [facultyClasses, setFacultyClasses] = useState(() => loadClasses());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    saveClasses(facultyClasses);
  }, [facultyClasses]);

  const handleOpenClass = (classId) => {
    navigate(`/classroom/${classId}`);
  };

  const handleEditClass = (classId) => {
    // For now, navigate to classroom and open edit modal
    navigate(`/classroom/${classId}`, { state: { openEdit: true } });
  };

  const handleDeleteClass = (classId) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      setFacultyClasses(facultyClasses.filter(c => c.id !== classId));
    }
  };

  return (
    <div className="profile-page">
      <main className="profile-content">
        <button onClick={() => navigate('/faculty-classes')} className="back-link">← Back</button>

        <section className="profile-card">
          <div>
            <h1>Manage Classes</h1>
            <p>View and manage all classes you are teaching.</p>
          </div>
          <button className="post-button" onClick={() => { setCreateError(''); setShowCreateModal(true) }}>Create Class</button>
        </section>

        <section className="grid">
          <div className="col-left">
            <div className="block">
              <h2 className="block-title">Your Classes ({facultyClasses.length})</h2>
              <div className="class-grid">
                {facultyClasses.map((c) => (
                  <div key={c.id} className="class-card">
                    <div className="class-card-head">
                      <div>
                        <div className="class-card-title">{c.name}</div>
                        <div className="class-card-sub">{c.semester}</div>
                      </div>
                      <div className="class-card-count">👥 {c.students}</div>
                    </div>
                    <p className="class-card-desc">{c.description}</p>
                    <div className="class-card-actions">
                      <button className="download-btn" onClick={() => handleOpenClass(c.id)}>Open</button>
                      <button className="download-btn" onClick={() => handleEditClass(c.id)}>Edit</button>
                      <button className="cancel-button" onClick={() => handleDeleteClass(c.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:700}}>
            <h3>Create Class</h3>
            <input id="className" className="title-input" placeholder="Subject / Class name" />
            <input id="classSemester" className="title-input" placeholder="Semester / Section" style={{marginTop:8}} />
            <input id="classStudents" className="title-input" placeholder="Students count" style={{marginTop:8}} />
            <textarea id="classDesc" className="description-textarea" placeholder="Description" rows={3} style={{marginTop:8}} />
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
              <button className="cancel-button" onClick={() => { setCreateError(''); setShowCreateModal(false) }}>Cancel</button>
              <button className="post-button" onClick={() => {
                const name = document.getElementById('className')?.value || ''
                const semester = document.getElementById('classSemester')?.value || ''
                const studentsRaw = document.getElementById('classStudents')?.value || ''
                const description = document.getElementById('classDesc')?.value || ''
                const normalizedName = name.trim()
                if (!normalizedName) {
                  setCreateError('Enter class name')
                  return
                }
                const existingSubject = facultyClasses?.[0]?.name?.trim()
                if (existingSubject && normalizedName.toLowerCase() !== existingSubject.toLowerCase()) {
                  setCreateError(`One teacher can only have one subject: ${existingSubject}`)
                  return
                }
                const students = Number(studentsRaw) || 0
                const next = { id: Date.now(), name: normalizedName, semester, students, description }
                setFacultyClasses([next, ...facultyClasses])
                setShowCreateModal(false)
                setCreateError('')
              }}>Create</button>
            </div>
            {createError && <p className="field-error">{createError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageClasses;