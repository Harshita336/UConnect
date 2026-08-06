import { useState, useEffect } from 'react'
import InputField from './InputField'
import Button from './Button'
import './LoginCard.css'

function LoginCard({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Check for error parameters from Google OAuth failure redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const errorParam = params.get('error')
    if (errorParam === 'unauthorized_email') {
      setError('Access Denied: Only @chitkara.edu.in email accounts are allowed.')
    } else if (errorParam === 'google_disabled') {
      setError('Google login is temporarily disabled. Please use email & password or Dev Login.')
    } else if (errorParam) {
      setError('Authentication failed. Please try again.')
    }
  }, [])

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/google`
  }

  const validateEmail = (email) => /^[a-zA-Z0-9._-]+@chitkara\.edu\.in$/i.test(email)

  const handlePasswordLogin = async () => {
    setError('')

    if (!email) return setError('Please enter your Chitkara email')
    if (!validateEmail(email)) return setError('Please use a valid @chitkara.edu.in email')
    if (!password) return setError('Please enter your password')

    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Login failed. Please check your credentials.')
        setLoading(false)
        return
      }

      // Session is set on the backend — fetch the full user from /auth/me
      const meRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/me`, {
        credentials: 'include',
      })

      if (meRes.ok) {
        const meData = await meRes.json()
        onLogin(meData.user)
      } else {
        // Fallback to data returned from login
        onLogin(data.data?.user)
      }
    } catch (err) {
      setError('Could not connect to server. Make sure the backend is running.')
    }
    setLoading(false)
  }

  return (
    <div className="login-card">
      <div className="card-header">
        <h2 className="card-title">Sign In</h2>
        <p className="card-subtitle">Enter your Chitkara credentials to continue</p>
      </div>

      <div className="card-body">
        {/* Error Alert */}
        {error && (
          <div className="error-message-alert" style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.85rem',
            marginBottom: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '500',
          }}>
            <span style={{ fontSize: '1.1rem' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Google OAuth Button — hidden when VITE_DISABLE_GOOGLE_AUTH=true */}
        {import.meta.env.VITE_DISABLE_GOOGLE_AUTH !== 'true' && (
          <button
            className="google-login-btn"
            onClick={handleGoogleLogin}
            type="button"
          >
            <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        )}

        {/* Dev Login Buttons — only shown when VITE_DEV_MODE=true */}
        {import.meta.env.VITE_DEV_MODE === 'true' && (
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(234, 179, 8, 0.08)',
              border: '1px dashed rgba(234, 179, 8, 0.4)',
              borderRadius: 10, padding: '8px 12px',
              fontSize: '0.75rem', color: '#ca8a04', fontWeight: 500
            }}>
              🧪 Dev Mode — skip Google OAuth for local testing
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => { window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/dev-login?role=student` }}
                style={{
                  flex: 1, padding: '9px 12px', borderRadius: 8, border: '1px dashed rgba(234,179,8,0.5)',
                  background: 'rgba(234,179,8,0.07)', color: '#b45309', fontWeight: 600,
                  fontSize: '0.82rem', cursor: 'pointer',
                }}
              >
                🎓 Dev Login as Student
              </button>
              <button
                type="button"
                onClick={() => { window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/dev-login?role=faculty` }}
                style={{
                  flex: 1, padding: '9px 12px', borderRadius: 8, border: '1px dashed rgba(99,102,241,0.5)',
                  background: 'rgba(99,102,241,0.07)', color: '#4338ca', fontWeight: 600,
                  fontSize: '0.82rem', cursor: 'pointer',
                }}
              >
                👨‍🏫 Dev Login as Faculty
              </button>
            </div>
          </div>
        )}

        {/* Divider — only show if Google button OR dev buttons are visible */}
        {(import.meta.env.VITE_DISABLE_GOOGLE_AUTH !== 'true' || import.meta.env.VITE_DEV_MODE === 'true') && (
          <div className="divider">
            <span className="divider-text">or sign in with password</span>
          </div>
        )}

        {/* Email Field */}
        <InputField
          label="Chitkara University Email"
          type="email"
          placeholder="yourname@chitkara.edu.in"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError('') }}
          icon="📧"
          autoFocus
        />

        {/* Password Field */}
        <div style={{ position: 'relative' }}>
          <InputField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError('') }}
            icon="🔒"
            onKeyDown={(e) => e.key === 'Enter' && handlePasswordLogin()}
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            style={{
              position: 'absolute', right: 12, top: '62%',
              transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '1rem', color: 'var(--text-muted, #888)',
            }}
            tabIndex={-1}
            aria-label="Toggle password visibility"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted, #888)', marginTop: -8, marginBottom: 4 }}>
          Don't have a password? Log in with Google first, then set one from your profile.
        </p>

        <Button
          text="Sign In"
          onClick={handlePasswordLogin}
          loading={loading}
          fullWidth
        />
      </div>

      <div className="card-footer">
        <div className="security-note">
          <span className="lock-icon">🔒</span>
          <span className="note-text">
            Only verified Chitkara University members can access this platform.
          </span>
        </div>
      </div>
    </div>
  )
}

export default LoginCard
