import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './AskDoubt.css'

function AskDoubt({ user }) {
  const navigate = useNavigate();
  const { classId } = useParams();

  const [doubtTitle, setDoubtTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [titleError, setTitleError] = useState('')

  // Mock class data - in real app, fetch from API
  const classData = {
    1: { name: "Backend Engineering" },
    2: { name: "Data Structures" },
    3: { name: "Linux Administration" },
    4: { name: "Computer Networks" },
    5: { name: "Discrete Structures" },
    101: { name: "DBMS" },
    102: { name: "Operating Systems" },
    103: { name: "Python" },
    104: { name: "Frontend Engineering" }
  };

  const className = classData[classId]?.name || "Unknown Class";

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = () => {
    if (!doubtTitle.trim()) {
      setTitleError('Please enter a doubt title')
      return
    }
    setTitleError('')

    // Here you would typically submit to a backend
    if (user && user.role === 'faculty') navigate('/faculty-classes');
    else navigate('/my-courses')
  }

  const handleCancel = () => {
    if (user && user.role === 'faculty') navigate('/faculty-classes');
    else navigate('/my-courses')
  }

  return (
    <div className="ask-doubt-page">
      <div className="ask-doubt-content">
        <div className="back-button-container">
          <button onClick={handleCancel} className="back-button">
            ← Back
          </button>
        </div>

        <div className="ask-doubt-main">
          <h1 className="page-title">Ask a Doubt in {className}</h1>

          <div className="form-section">
            <div className="form-group">
              <label className="form-label">Doubt Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="What is your doubt?"
                value={doubtTitle}
                onChange={(e) => {
                  setDoubtTitle(e.target.value)
                  if (titleError) setTitleError('')
                }}
              />
              {titleError && <p className="field-error">{titleError}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                placeholder="Provide more details about your doubt..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Add Resource (optional)</label>
              <input
                type="file"
                className="form-file"
                onChange={handleFileChange}
              />
              {selectedFile && <p className="file-name">Selected: {selectedFile.name}</p>}
            </div>

            <div className="form-actions">
              <button className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleSubmit}>
                Post Doubt
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AskDoubt