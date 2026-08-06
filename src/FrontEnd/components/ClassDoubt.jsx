import { useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import './ClassDoubt.css'
import { classData, doubtsData } from '../../utils/doubtsData'

function ClassDoubt() {
  const navigate = useNavigate();
  const { classId, doubtId } = useParams();
  const location = useLocation();

  const className = classData[classId]?.name || "Unknown Class";
  const doubt = doubtsData[classId]?.find(d => d.id == doubtId);

  if (!doubt) {
    return <div>Doubt not found</div>;
  }

  const [newAnswer, setNewAnswer] = useState('')
  const [answerError, setAnswerError] = useState('')

  const handleSubmitAnswer = () => {
    if (!newAnswer.trim()) {
      setAnswerError('Please enter an answer')
      return
    }
    setAnswerError('')
    setNewAnswer('')
  }

  return (
    <div className="class-doubt-page">
      <div className="question-content">
        <div className="back-button-container">
          <button
            onClick={() => {
              const returnTo = location.state?.returnTo
              if (returnTo) {
                navigate(returnTo)
                return
              }
              navigate(-1)
            }}
            className="back-button"
          >
            ← Back
          </button>
        </div>

        <div className="question-main">
          <div className="question-card">
            <div className="question-body">
              <h1 className="question-title">{doubt.title}</h1>
              <p className="question-description">{doubt.description}</p>
              <div className="reaction-row">
                <span className="reaction-item">👍 {doubt.upvotes}</span>
                <span className="reaction-item">👎 0</span>
              </div>

              <div className="question-meta">
                <span>Asked by {doubt.askedBy} • {doubt.timeAgo}</span>
                {doubt.resolved && <span className="resolved-badge">✓ Resolved</span>}
              </div>
            </div>
          </div>

          <div className="answers-section">
            <h2 className="answers-title">{doubt.answers.length} Answers</h2>

            {doubt.answers.map(answer => (
              <div key={answer.id} className="answer-card">
                <div className="answer-body">
                  {answer.isTeacher && (
                    <div className="teacher-badge">
                      <i className="fa-solid fa-graduation-cap"></i> Teacher Answer
                    </div>
                  )}
                  <p className="answer-content">{answer.content}</p>
                  <div className="reaction-row">
                    <span className="reaction-item">👍 {answer.upvotes}</span>
                    <span className="reaction-item">👎 0</span>
                  </div>
                  <div className="answer-meta">
                    <span>Answered by {answer.author} • {answer.timeAgo}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="your-answer-section">
            <h3 className="your-answer-title">Your Answer</h3>
            <textarea
              className="answer-textarea"
              placeholder="Share your knowledge..."
              value={newAnswer}
              onChange={(e) => {
                setNewAnswer(e.target.value)
                if (answerError) setAnswerError('')
              }}
              rows={6}
            />
            {answerError && <p className="field-error">{answerError}</p>}
            <button className="post-answer-btn" onClick={handleSubmitAnswer}>
              Post Answer
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClassDoubt