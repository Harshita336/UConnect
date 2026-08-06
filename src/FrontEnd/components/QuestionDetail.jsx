import { useMemo, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { getIdentityFromEmail } from '../../utils/identity'
import { useAppData } from '../../contexts/AppDataContext'
import './QuestionDetail.css'

function QuestionDetail({ user }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const {
    getQuestionById,
    editQuestion,
    deleteQuestion,
    addAnswer,
    editAnswer,
    deleteAnswer,
  } = useAppData()
  const identity = getIdentityFromEmail(user?.email || '');
  const displayName = identity.name || user?.name || 'User';
  const currentUserId = identity.id || user?.studentId || user?.email || displayName;
  const currentUser = { id: currentUserId }

  const [searchQuery] = useState('')
  const [newAnswer, setNewAnswer] = useState('')
  const [dialogState, setDialogState] = useState({ type: null, targetId: null })
  const [editedQuestionText, setEditedQuestionText] = useState('')
  const [editedAnswerText, setEditedAnswerText] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [answerError, setAnswerError] = useState('')
  const [answerReactions, setAnswerReactions] = useState({})

  const questionId = String(id)
  const question = getQuestionById(questionId)
  const answersState = question?.answers || []

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredAnswers = useMemo(() => {
    if (!normalizedQuery) return answersState

    return answersState.filter((answer) => {
      const searchableText = [answer.content, answer.author, answer.timeAgo]
        .join(' ')
        .toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }, [normalizedQuery, answersState])

  const isQuestionOwner = currentUser.id === question?.userId
  const isAnswerOwner = (answer) => currentUser.id === answer.userId
  const getAnswerById = (answerId) => answersState.find((answer) => answer.id === answerId)
  const getAnswerLikes = (answerId) => {
    const answer = getAnswerById(answerId)
    return answer?.likes ?? answer?.upvotes ?? 0
  }

  const getAnswerReaction = (answer) => {
    return answerReactions[answer.id] || {
      likes: answer.likes ?? answer.upvotes ?? 0,
      dislikes: 0,
      userAction: null,
    }
  }

  const updateReaction = (reaction, action) => {
    const nextReaction = { ...reaction }

    if (action === 'like') {
      if (nextReaction.userAction === 'like') {
        nextReaction.likes = Math.max(0, nextReaction.likes - 1)
        nextReaction.userAction = null
      } else {
        if (nextReaction.userAction === 'dislike') {
          nextReaction.dislikes = Math.max(0, nextReaction.dislikes - 1)
        }
        nextReaction.likes += 1
        nextReaction.userAction = 'like'
      }
    } else {
      if (nextReaction.userAction === 'dislike') {
        nextReaction.dislikes = Math.max(0, nextReaction.dislikes - 1)
        nextReaction.userAction = null
      } else {
        if (nextReaction.userAction === 'like') {
          nextReaction.likes = Math.max(0, nextReaction.likes - 1)
        }
        nextReaction.dislikes += 1
        nextReaction.userAction = 'dislike'
      }
    }

    return nextReaction
  }

  const updateQuestions = (updater) => {
    // Context is the only source of truth; use editQuestion for targeted updates.
    return updater
  }

  const handleAnswerLike = (answerId) => {
    setAnswerReactions((current) => {
      const currentReaction = current[answerId] || { likes: getAnswerLikes(answerId), dislikes: 0, userAction: null }
      return {
        ...current,
        [answerId]: updateReaction(currentReaction, 'like'),
      }
    })
  }

  const handleAnswerDislike = (answerId) => {
    setAnswerReactions((current) => {
      const currentReaction = current[answerId] || { likes: getAnswerLikes(answerId), dislikes: 0, userAction: null }
      return {
        ...current,
        [answerId]: updateReaction(currentReaction, 'dislike'),
      }
    })
  }

  const applyQuestionReaction = (action) => {
    if (!question) return
    const reactions =
      question.reactions && typeof question.reactions === 'object' && !Array.isArray(question.reactions)
        ? { ...question.reactions }
        : {}
    const currentAction = reactions[currentUserId] || null
    if (currentAction === action) return

    let nextLikes = Number.isFinite(question.likes) ? question.likes : 0
    let nextDislikes = Number.isFinite(question.dislikes) ? question.dislikes : 0
    if (currentAction === 'like') nextLikes = Math.max(0, nextLikes - 1)
    if (currentAction === 'dislike') nextDislikes = Math.max(0, nextDislikes - 1)

    if (action === 'like') {
      nextLikes += 1
      reactions[currentUserId] = 'like'
    } else {
      nextDislikes += 1
      reactions[currentUserId] = 'dislike'
    }

    editQuestion(question.id, { likes: nextLikes, dislikes: nextDislikes, reactions })
  }

  const handleQuestionLike = () => {
    applyQuestionReaction('like')
  }

  const handleQuestionDislike = () => {
    applyQuestionReaction('dislike')
  }

  const handleDeleteQuestion = (targetId) => {
    if (!targetId) return
    deleteQuestion(targetId)
    closeDialog()
    navigate(location.state?.from || -1)
  }

  const handleSubmitAnswer = () => {
    if (!newAnswer.trim()) {
      setAnswerError('Please enter your answer')
      return
    }

    if (!question) return

    const nextAnswerId = addAnswer(question.id, {
      content: newAnswer.trim(),
      author: displayName,
      timeAgo: 'Just now',
      isTeacher: user?.role === 'faculty',
      userId: currentUserId,
    })
    setAnswerReactions((current) => ({
      ...current,
      [nextAnswerId]: { likes: 0, dislikes: 0, userAction: null },
    }))
    setAnswerError('')
    setNewAnswer('')
  }

  const closeDialog = () => {
    setDialogState({ type: null, targetId: null })
    setDialogError('')
  }

  const handleQuestionEditStart = () => {
    if (!isQuestionOwner || !question) return
    setEditedQuestionText(question.description)
    setDialogError('')
    setDialogState({ type: 'edit-question', targetId: question.id })
  }

  const handleQuestionEditSave = () => {
    if (!isQuestionOwner) return
    if (!editedQuestionText.trim()) {
      setDialogError('Question cannot be empty')
      return
    }

    if (!question) return

    const nextDescription = editedQuestionText.trim()
    editQuestion(question.id, { description: nextDescription })
    closeDialog()
  }

  const handleAnswerEditStart = (answer) => {
    if (!isAnswerOwner(answer)) return
    setEditedAnswerText(answer.content)
    setDialogError('')
    setDialogState({ type: 'edit-answer', targetId: answer.id })
  }

  const handleAnswerEditSave = (answerId) => {
    const targetAnswer = getAnswerById(answerId)
    if (!targetAnswer || !isAnswerOwner(targetAnswer)) return
    if (!editedAnswerText.trim()) {
      setDialogError('Answer cannot be empty')
      return
    }

    const nextContent = editedAnswerText.trim()
    editAnswer(question.id, answerId, { content: nextContent })
    closeDialog()
  }

  const handleAnswerDelete = (answerId) => {
    const targetAnswer = getAnswerById(answerId)
    if (!targetAnswer || !isAnswerOwner(targetAnswer)) return
    deleteAnswer(question.id, answerId)
    setAnswerReactions((current) => {
      const next = { ...current }
      delete next[answerId]
      return next
    })
    closeDialog()
  }

  const openQuestionDeleteDialog = () => {
    if (!isQuestionOwner || !question) return
    setDialogError('')
    setDialogState({ type: 'delete-question', targetId: question.id })
  }

  const openAnswerDeleteDialog = (answer) => {
    if (!isAnswerOwner(answer)) return
    setDialogError('')
    setDialogState({ type: 'delete-answer', targetId: answer.id })
  }

  if (!question) return null

  return (
    <div className="question-detail-page">
      <div className="question-content">
        <div className="back-button-container">
          <button onClick={() => navigate(location.state?.from || -1)} className="back-button">
            ← Back
          </button>
        </div>

        <div className="question-main">
          <div className="question-card">
            {question ? (
              <div className="question-body">
                <div className="question-header">
                  <h1 className="question-title">{question.title}</h1>
                  {isQuestionOwner && (
                    <div className="question-actions">
                      <button className="action-btn" type="button" onClick={handleQuestionEditStart}>Edit</button>
                      <button className="action-btn danger" type="button" onClick={openQuestionDeleteDialog}>Delete</button>
                    </div>
                  )}
                </div>

                <p className="question-description">{question.description}</p>
                
                <div className="question-tags">
                  {(question.tags || []).map(tag => (
                    <span key={tag} className="question-tag">{tag}</span>
                  ))}
                </div>

                <div className="question-reaction-bar">
                  <button
                    className="reaction-btn like"
                    onClick={handleQuestionLike}
                  >
                    <span className="reaction-icon">👍</span>
                      <span className="reaction-count">{question.likes ?? 0}</span>
                  </button>
                  <button
                    className="reaction-btn dislike"
                    onClick={handleQuestionDislike}
                  >
                    <span className="reaction-icon">👎</span>
                      <span className="reaction-count">{question.dislikes ?? 0}</span>
                  </button>
                </div>
                
                <div className="question-meta">
                    <span>Asked by {question.askedBy} • {question.timeAgo}</span>
                    {question.edited && <span className="edited-label"> • Edited</span>}
                </div>
              </div>
            ) : (
              <div className="empty-state-card">
                <h2>Question not found</h2>
                <p>This question is not available.</p>
              </div>
            )}
          </div>

          {question && (
          <>
          <div className="answers-section">
            <h2 className="answers-title">{filteredAnswers.length} Answers</h2>
            
            {filteredAnswers.length === 0 ? (
              <div className="empty-state-card compact">
                <h2>No answers match your search</h2>
                <p>Try another keyword or clear the search bar to view the full discussion.</p>
              </div>
            ) : filteredAnswers.map(answer => (
              <div key={answer.id} className="answer-card">
                <div className="answer-body">
                  <div className="answer-head">
                    {answer.isTeacher && (
                      <div className="teacher-badge">
                        <i className="fa-solid fa-graduation-cap"></i> Teacher Answer
                      </div>
                    )}
                    {isAnswerOwner(answer) && (
                      <div className="answer-actions">
                        <button className="action-btn" type="button" onClick={() => handleAnswerEditStart(answer)}>Edit</button>
                        <button className="action-btn danger" type="button" onClick={() => openAnswerDeleteDialog(answer)}>Delete</button>
                      </div>
                    )}
                  </div>

                  <p className="answer-content">{answer.content}</p>
                  <div className="answer-reaction-bar">
                    <button
                      className={`reaction-btn like ${getAnswerReaction(answer).userAction === 'like' ? 'active-like' : ''}`}
                      onClick={() => handleAnswerLike(answer.id)}
                    >
                      <span className="reaction-icon">👍</span>
                      <span className="reaction-count">{getAnswerReaction(answer).likes}</span>
                    </button>
                    <button
                      className={`reaction-btn dislike ${getAnswerReaction(answer).userAction === 'dislike' ? 'active-dislike' : ''}`}
                      onClick={() => handleAnswerDislike(answer.id)}
                    >
                      <span className="reaction-icon">👎</span>
                      <span className="reaction-count">{getAnswerReaction(answer).dislikes}</span>
                    </button>
                  </div>
                  <div className="answer-meta">
                    <span>Answered by {answer.author} • {answer.timeAgo}</span>
                    {answer.edited && <span className="edited-label">Edited</span>}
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
          </>
          )}
        </div>
      </div>
      {dialogState.type && (
        <div className="dialog-overlay" role="presentation">
          <div className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <h3 className="dialog-title" id="dialog-title">
              {dialogState.type.startsWith('delete') ? 'Delete item?' : 'Edit item'}
            </h3>
            {dialogState.type.startsWith('delete') ? (
              <p className="dialog-body">This action cannot be undone.</p>
            ) : (
              <div className="dialog-body">
                <textarea
                  className="dialog-textarea"
                  rows={5}
                  value={dialogState.type === 'edit-question' ? editedQuestionText : editedAnswerText}
                  onChange={(e) =>
                    dialogState.type === 'edit-question'
                      ? setEditedQuestionText(e.target.value)
                      : setEditedAnswerText(e.target.value)
                  }
                />
                {dialogError && <p className="dialog-error">{dialogError}</p>}
              </div>
            )}
            <div className="dialog-actions">
              <button className="dialog-btn ghost" type="button" onClick={closeDialog}>Cancel</button>
              {dialogState.type === 'edit-question' && (
                <button className="dialog-btn" type="button" onClick={handleQuestionEditSave}>Save</button>
              )}
              {dialogState.type === 'edit-answer' && (
                <button className="dialog-btn" type="button" onClick={() => handleAnswerEditSave(dialogState.targetId)}>Save</button>
              )}
              {dialogState.type === 'delete-question' && (
                <button className="dialog-btn danger" type="button" onClick={() => handleDeleteQuestion(dialogState.targetId ?? question?.id)}>Delete</button>
              )}
              {dialogState.type === 'delete-answer' && (
                <button className="dialog-btn danger" type="button" onClick={() => handleAnswerDelete(dialogState.targetId)}>Delete</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuestionDetail