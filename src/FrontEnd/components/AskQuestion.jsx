import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import { useAppData } from '../../contexts/AppDataContext'
import './AskQuestion.css'

function AskQuestion({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { addQuestion } = useAppData()
  const [questionTitle, setQuestionTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [errors, setErrors] = useState({ title: '' })

  const availableTags = ['Exams', 'Placements', 'Coding', 'Hostel', 'Clubs', 'Sports', 'Events', 'Academics']

  const identity = getIdentityFromEmail(user?.email || '');
  const displayName = identity.name || user?.name || 'User';
  const currentUserId = identity.id || user?.studentId || user?.email || displayName

  const selectedClassroomId = location.state?.classroomId || null

  const handleBack = () => {
    navigate(location.state?.from || -1);
  };

  const handleTagClick = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const handleSubmit = () => {
    if (!questionTitle.trim()) {
      setErrors((current) => ({ ...current, title: 'Please enter a question title' }))
      return
    }

    setErrors((current) => ({ ...current, title: '' }))
    
    const nextQuestion = {
      classroomId: selectedClassroomId,
      title: questionTitle.trim(),
      description: description.trim(),
      tags: selectedTags,
      askedBy: displayName,
      timeAgo: 'Just now',
      userId: currentUserId,
    }
    addQuestion(nextQuestion)
    navigate('/community')
  }

  const handleCancel = () => {
    handleBack()
  }

  return (
    <div className="ask-question-page">
      <div className="ask-content">
        <div className="back-button-container">
          <button onClick={handleBack} className="back-button">
            ← Back
          </button>
        </div>

        <div className="ask-form-container">
          <h1 className="ask-title">Ask a Question</h1>
          
          <div className="form-section">
            <label className="form-label" htmlFor="question-title">Question Title</label>
            <input
              type="text"
              id="question-title"
              className="title-input"
              placeholder="What would you like to ask?"
              value={questionTitle}
              onChange={(e) => {
                setQuestionTitle(e.target.value)
                if (errors.title) {
                  setErrors((current) => ({ ...current, title: '' }))
                }
              }}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'question-title-error' : undefined}
            />
            {errors.title && (
              <p className="field-error" id="question-title-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-section">
            <label className="form-label">Description</label>
            <textarea
              className="description-textarea"
              placeholder="Provide more details about your question..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
            />
          </div>

          <div className="form-section">
            <label className="form-label">Tags</label>
            <div className="tags-container">
              {availableTags.map(tag => (
                <button
                  key={tag}
                  className={`tag-button ${selectedTags.includes(tag) ? 'selected' : ''}`}
                  onClick={() => handleTagClick(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button className="post-button" onClick={handleSubmit}>
              Post Question
            </button>
            <button className="cancel-button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AskQuestion