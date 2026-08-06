import { useMemo } from "react";
import "./Community.css";
import { useLocation, useNavigate } from "react-router-dom";
import { filterBySemester, getAdmissionYear, getCurrentSemester } from "../../utils/semester";
import { getIdentityFromEmail } from "../../utils/identity";
import { useAppData } from "../../contexts/AppDataContext";


function Community({ user }) {
  const { questions, query, setQuery } = useAppData()
  const navigate = useNavigate();
  const location = useLocation();
  const identity = getIdentityFromEmail(user?.email || "");
  const admissionYear = getAdmissionYear(user?.startYear) || getAdmissionYear(identity.startYear) || getAdmissionYear(identity.batch) || getAdmissionYear(user?.batch);
  const currentSemester = getCurrentSemester(admissionYear);

  const studentClassrooms = [
    {
      id: 1,
      name: "Data Structures and Algorithms",
      instructor: "Dr. Rajesh Verma",
      semester: 3,
      nextClass: "Mon 10:00 AM",
    },
    {
      id: 2,
      name: "Database Management Systems",
      instructor: "Prof. Anita Desai",
      semester: 4,
      nextClass: "Tue 2:00 PM",
    },
    {
      id: 3,
      name: "Operating Systems",
      instructor: "Dr. Suresh Nair",
      semester: 4,
      nextClass: "Wed 11:00 AM",
    },
  ];

  const facultyClassrooms = [
    {
      id: 1,
      name: "Data Structures and Algorithms - G-17",
      instructor: "68 students",
      nextClass: "Mon 10:00 AM",
    },
    {
      id: 2,
      name: "Data Structures and Algorithms - G-18",
      instructor: "45 students",
      nextClass: "Tue 2:00 PM",
    },
    {
      id: 3,
      name: "Data Structures and Algorithms - G-19",
      instructor: "72 students",
      nextClass: "Wed 11:00 AM",
    },
  ];

  const classrooms = user && user.role === 'faculty'
    ? facultyClassrooms
    : filterBySemester(studentClassrooms, currentSemester);

  const selectedClassroomId = location.state?.openClassroomId || null
  const classroom = classrooms.find((item) => item.id === selectedClassroomId)
  const currentClassroomId = selectedClassroomId || classroom?.id
  const classFilteredQuestions = questions.filter(
    (q) => q.classroomId === currentClassroomId
  )
  const safeQuestions = classFilteredQuestions.length ? classFilteredQuestions : questions

  const normalizedQuery = query.trim().toLowerCase();
  const filteredQuestions = useMemo(() => {
    if (!normalizedQuery) return safeQuestions;

    return safeQuestions.filter((question) => {
      const searchableText = [
        question.title,
        question.description,
        question.askedBy,
        question.timeAgo,
        ...(question.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery, safeQuestions]);

  const filteredClassrooms = useMemo(() => {
    if (!normalizedQuery) return classrooms;

    return classrooms.filter((classroom) => {
      const searchableText = [classroom.name, classroom.instructor, classroom.nextClass]
        .join(' ')
        .toLowerCase();
      return searchableText.includes(normalizedQuery);
    });
  }, [classrooms, normalizedQuery]);

  const handleQuestionClick = (questionId) => {
    // open question via route so back-navigation and direct links work
    navigate(`/question/${questionId}`, { state: { from: '/community' } });
  };

  const handleClassroomClick = (classroomId) => {
    navigate(`/classroom/${classroomId}`, { state: { from: '/community' } });
  };

  return (
    <div className="community-page">
      <div className="content">
        {user && user.role === 'faculty' && (
          <div className="back-button-container" style={{marginBottom: '16px'}}>
            <button onClick={() => navigate('/faculty-classes')} className="back-button">
              ← Back
            </button>
          </div>
        )}
        <div className="layout">
          {/* Left */}
          <section className="left">
            <div className="page-head">
              <div>
                <h1 className="page-title">Community</h1>
                <div style={{ marginTop: 10 }}>
                  <input
                    className="title-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search question"
                    aria-label="Search questions"
                  />
                </div>
              </div>
              <button
                className="ask-btn"
                onClick={() => navigate('/ask-question', { state: { from: '/community' } })}
              >
                <span className="plus">+</span> Ask Question
              </button>
            </div>

            <div className="feed">
              {filteredQuestions.length === 0 ? (
                <div className="empty-state-card">
                  <h2>No questions match your search</h2>
                  <p>Try a different keyword or clear the search field to restore the full feed.</p>
                </div>
              ) : filteredQuestions.map((question) => (
                <article
                  key={question?.id}
                  className="card"
                  onClick={() => handleQuestionClick(question?.id)}
                >
                  <h2 className="card-title">{question?.title}</h2>

                  <div className="tags">
                    {question?.tags?.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="reaction-row">
                    <span className="reaction-item">👍 {question?.likes ?? 0}</span>
                    <span className="reaction-item">👎 {question?.dislikes ?? 0}</span>
                  </div>

                  <div className="meta">
                    <div className="meta-left">
                      <span className="meta-muted">Asked by {question?.askedBy}</span>
                      <span className="meta-dot">•</span>
                      <span className="meta-faint">{question?.timeAgo}</span>
                    </div>

                    <div className="meta-right">
                      <span className="meta-item meta-answers">💬 {question?.answers?.length ?? 0} answers</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Right */}
          <aside className="right">
            <h2 className="side-title">My Classrooms</h2>

            <div className="side-list">
              {filteredClassrooms.length === 0 ? (
                <div className="empty-state-card compact">
                  <h2>No classrooms found</h2>
                  <p>Search by class name, instructor, or schedule.</p>
                </div>
              ) : filteredClassrooms.map((c) => (
                <div
                  key={c.id}
                  className="side-card"
                  onClick={() => handleClassroomClick(c.id)}
                >
                  <div className="side-ico">📖</div>
                  <div className="side-info">
                    <div className="side-name">{c.name}</div>
                    <div className="side-sub">{c.instructor}</div>
                    <div className="side-sub faint">
                      Next class: {c.nextClass}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Community;
