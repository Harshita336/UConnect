import { useLocation, useNavigate } from "react-router-dom";
import { getIdentityFromEmail } from "../../utils/identity";
import { filterBySemester, getAdmissionYear, getCurrentSemester, getSemesterLabel } from "../../utils/semester";
import "./MyCourses.css";
function MyCourses({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const identity = getIdentityFromEmail(user?.email || "");
  const displayName = identity.name || user?.name || "User";
  const admissionYear = getAdmissionYear(user?.startYear) || getAdmissionYear(identity.startYear) || getAdmissionYear(identity.batch) || getAdmissionYear(user?.batch);
  const currentSemester = getCurrentSemester(admissionYear);

  const ongoing = [
    { id: 1, name: "Backend Engineering", instructor: "Dr. Rajesh Verma", semester: 6, color: "#2F80ED" },
    { id: 2, name: "Data Structures", instructor: "Dr. Neha Sharma", semester: 6, color: "#27AE60" },
    { id: 3, name: "Linux Administration", instructor: "Dr. Amit Gupta", semester: 6, color: "#EB5757" },
    { id: 4, name: "Computer Networks", instructor: "Dr. Priya Singh", semester: 6, color: "#9B51E0" },
    { id: 5, name: "Discrete Structures", instructor: "Dr. Suresh Nair", semester: 6, color: "#F2994A" }
  ];

  const previous = [
    { id: 101, name: "DBMS", instructor: "Prof. Anita Desai", semester: 5, color: "#6B7280" },
    { id: 102, name: "Operating Systems", instructor: "Dr. Suresh Nair", semester: 5, color: "#4B5563" },
    { id: 103, name: "Python", instructor: "Dr. Priya Sharma", semester: 4, color: "#10B981" },
    { id: 104, name: "Frontend Engineering", instructor: "Dr. Neha Kapoor", semester: 4, color: "#7C3AED" }
  ];

  const allCourses = [...ongoing, ...previous];
  const visibleCourses = filterBySemester(allCourses, currentSemester);
  const coursesBySemester = visibleCourses.reduce((acc, c) => {
    const sem = Number(c.semester) || 1;
    ;(acc[sem] = acc[sem] || []).push(c);
    return acc;
  }, {});
  const semesterOrder = Array.from({ length: currentSemester }, (_, i) => currentSemester - i);
  // navigation to classroom detail handled via routes

  return (
    <div className="community-page">
      <div className="courses-container">
        <button className="back-button" onClick={() => navigate(location.state?.from || -1)}>← Back</button>
        <h1 className="courses-title">My Courses</h1>

        {semesterOrder.map((sem) => {
          const courses = coursesBySemester[sem] || [];
          return (
            <section key={sem} className="courses-section">
              <h2 className="section-title">{getSemesterLabel(sem)}</h2>
              {courses.length === 0 ? (
                <div className="empty-state-card compact">
                  <h2>No courses for this semester</h2>
                  <p>Courses will appear here when available.</p>
                </div>
              ) : (
                <div className="courses-grid">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className="course-card"
                      onClick={() => navigate(`/classroom/${course.id}`, { state: { from: '/my-courses' } })}
                    >
                      <div className="course-header" style={{ backgroundColor: course.color }}>
                        <h3>{course.name}</h3>
                        <p>{getSemesterLabel(course.semester)}</p>
                      </div>
                      <div className="course-body">
                        <p className="course-instructor">Instructor: {course.instructor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default MyCourses;