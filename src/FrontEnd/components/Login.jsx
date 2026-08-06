import { useState } from 'react'
import { getIdentityFromEmail, isValidChitkaraEmail } from '../../utils/identity'
import { useAppData } from '../../contexts/AppDataContext'
import './Login.css'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [studentId, setStudentId] = useState('')
  const [otp, setOtp] = useState('')
  const [role, setRole] = useState('student')
  const { login } = useAppData()
  const [errors, setErrors] = useState({ email: '', studentId: '', otp: '' })

  const handleSubmit = (e) => {
    e.preventDefault()

    const nextErrors = { email: '', studentId: '', otp: '' }
    if (!email) {
      nextErrors.email = 'Please enter your university email'
    }

    if (email && !isValidChitkaraEmail(email)) {
      nextErrors.email = 'Use your Chitkara email: name1234.becse24@chitkara.edu.in'
    }

    if (!studentId) {
      nextErrors.studentId = 'Please enter your student ID'
    }
    if (studentId && !/^\d{10}$/.test(studentId)) {
      nextErrors.studentId = 'Student ID must be exactly 10 digits'
    }

    if (!otp) {
      nextErrors.otp = 'Please enter the OTP'
    }

    if (otp && !/^[0-9]{4}$/.test(otp)) {
      nextErrors.otp = 'Enter a valid 4-digit OTP'
    }

    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.studentId || nextErrors.otp) {
      return
    }

    const identity = getIdentityFromEmail(email)
    const normalizedStudentId = studentId.trim()
    
    const baseUserData = {
      id: identity.id,
      email,
      branch: identity.branch,
      startYear: identity.startYear,
      endYear: identity.endYear,
      batch: identity.batch,
      yearLabel: identity.yearLabel,
      role,
      name: identity.name
    }
    const userData = role === 'faculty'
      ? {
        ...baseUserData,
        facultyId: `FAC-${normalizedStudentId}`,
        designation: 'Faculty',
        department: identity.branch,
      }
      : {
        ...baseUserData,
        studentId: normalizedStudentId,
      }
    login(userData)
    onLogin(userData)
  }

  return (
    <div className="login-container">
      <div className="login-header">
        <div className="logo">
          <div className="logo-icon"><i className="fa-solid fa-graduation-cap"></i></div>
        </div>
        <h1>UConnect</h1>
        <p>University Community & Classroom Portal</p>
      </div>

      <div className="login-form-container">
        <h2>Sign In</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">University Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name1234.becse24@chitkara.edu.in"
              required
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="studentId">Student ID</label>
            <input
              type="text"
              id="studentId"
              value={studentId}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, '').slice(0, 10)
                setStudentId(next)
                if (errors.studentId) {
                  setErrors((current) => ({ ...current, studentId: '' }))
                }
              }}
              placeholder="10 digit ID"
              inputMode="numeric"
              maxLength={10}
              required
            />
            {errors.studentId && <p className="field-error">{errors.studentId}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="otp">Enter OTP</label>
            <input
              type="text"
              id="otp"
              value={otp}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, '').slice(0, 4)
                setOtp(next)
                if (errors.otp) {
                  setErrors((current) => ({ ...current, otp: '' }))
                }
              }}
              placeholder="4 digit code"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              required
            />
            {errors.otp && <p className="field-error">{errors.otp}</p>}
          </div>

          <div className="form-group">
            <label>Login as</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={role === 'student'}
                  onChange={(e) => setRole(e.target.value)}
                />
                Student
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="role"
                  value="faculty"
                  checked={role === 'faculty'}
                  onChange={(e) => setRole(e.target.value)}
                />
                Faculty
              </label>
            </div>
          </div>

          <button type="submit" className="login-button">
            Login
          </button>
        </form>

        <p className="disclaimer">
          Only verified university members can access this platform.
        </p>
      </div>
    </div>
  )
}

export default Login