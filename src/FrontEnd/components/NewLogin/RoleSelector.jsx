import './RoleSelector.css'

function RoleSelector({ selected, onChange }) {
  return (
    <div className="role-selector">
      <label className="role-label">Login as</label>
      <div className="role-toggle">
        <button
          className={`role-option ${selected === 'student' ? 'active' : ''}`}
          onClick={() => onChange('student')}
          type="button"
        >
          Student
        </button>
        <button
          className={`role-option ${selected === 'faculty' ? 'active' : ''}`}
          onClick={() => onChange('faculty')}
          type="button"
        >
          Faculty
        </button>
      </div>
    </div>
  )
}

export default RoleSelector
