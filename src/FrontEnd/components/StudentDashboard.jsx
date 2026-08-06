import { useNavigate } from "react-router-dom";
import { getIdentityFromEmail } from "../../utils/identity";
import "./Dashboard.css";

function StudentDashboard({ user, onLogout }) {
  const navigate = useNavigate();

  const identity = getIdentityFromEmail(user?.email || "");
  const displayName = identity.name || user?.name || "User";

  return (
    <div className="dashboard">
      <main className="dashboard-content">
        <div className="user-info">
          <h2>Student Dashboard</h2>
          <div className="info-card">
            <p>
              <strong>Name:</strong> {displayName}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>Student ID:</strong> {identity.id || user.studentId}
            </p>
            <p>
              <strong>Role:</strong> {user.role}
            </p>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => navigate('/my-courses')}>
            <h3>📚 My Courses</h3>
            <p>View enrolled courses and assignments</p>
          </div>

          <div className="dashboard-card">
            <h3>📝 Assignments</h3>
            <p>Check pending and submitted assignments</p>
          </div>

          <div className="dashboard-card">
            <h3>📊 Grades</h3>
            <p>View your academic performance</p>
          </div>

          <div className="dashboard-card">
            <h3>📅 Schedule</h3>
            <p>Check your class timetable</p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/community')}
          >
            <h3>💬 Community</h3>
            <p>Ask questions and connect with peers</p>
          </div>

          <div className="dashboard-card">
            <h3>📋 Resources</h3>
            <p>Access course materials and library</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;
