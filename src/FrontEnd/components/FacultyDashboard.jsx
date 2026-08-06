import { useNavigate } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import './Dashboard.css'

function FacultyDashboard({ user, onLogout }) {
  const navigate = useNavigate()

  const identity = getIdentityFromEmail(user?.email || '')
  const displayName = identity.name || user?.name || 'User'

  return (
    <div className="dashboard">
      <main className="dashboard-content">
        <div className="user-info">
          <h2>Faculty Dashboard</h2>
          <div className="info-card">
            <p><strong>Name:</strong> Prof. {displayName}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Faculty ID:</strong> {identity.id || user.studentId}</p>
            <p><strong>Role:</strong> {user.role}</p>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => navigate('/faculty-classes')}>
            <h3>📚 My Classes</h3>
            <p>Manage courses and curriculum</p>
          </div>
          
          <div className="dashboard-card">
            <h3>👥 Students</h3>
            <p>View enrolled students and attendance</p>
          </div>
          
          <div className="dashboard-card">
            <h3>📝 Assignments</h3>
            <p>Create and grade assignments</p>
          </div>
          
          <div className="dashboard-card">
            <h3>📊 Analytics</h3>
            <p>View class performance analytics</p>
          </div>
          
          <div className="dashboard-card">
            <h3>📅 Schedule</h3>
            <p>Manage class schedules and office hours</p>
          </div>
          
          <div className="dashboard-card">
            <h3>💬 Messages</h3>
            <p>Communication with students and staff</p>
          </div>
          
          <div className="dashboard-card">
            <h3>📋 Resources</h3>
            <p>Upload and manage course materials</p>
          </div>
          
          <div className="dashboard-card">
            <h3>⚙️ Settings</h3>
            <p>Course settings and preferences</p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default FacultyDashboard