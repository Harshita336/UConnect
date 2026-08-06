import { useState } from 'react'
import LoginCard from './LoginCard'
import './LoginPage.css'

function LoginPage({ onLogin }) {
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left-panel">
          <div className="panel-overlay"></div>
          <div className="panel-content">
            <div className="logo-section">
              <div className="logo-circle">
                <svg className="logo-svg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="white" strokeWidth="3" opacity="0.3"/>
                  <circle cx="50" cy="50" r="35" stroke="white" strokeWidth="2" opacity="0.5"/>
                  <path d="M50 20 L50 45 M35 50 L65 50" stroke="white" strokeWidth="4" strokeLinecap="round"/>
                  <circle cx="50" cy="65" r="8" fill="white"/>
                </svg>
              </div>
              <h1 className="brand-title">UConnect</h1>
              <p className="brand-tagline">University Portal</p>
            </div>
            
            <div className="welcome-section">
              <h2 className="welcome-title">Connect. Learn. Grow.</h2>
              <p className="welcome-text">
                Your gateway to academic excellence and collaborative learning
              </p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Students</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">500+</div>
                <div className="stat-label">Faculty</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">100+</div>
                <div className="stat-label">Courses</div>
              </div>
            </div>

            <div className="features-modern">
              <div className="feature-modern">
                <div className="feature-icon-modern">🔒</div>
                <div className="feature-text-modern">
                  <div className="feature-title-modern">Secure Access</div>
                  <div className="feature-desc-modern">Protected authentication</div>
                </div>
              </div>
              <div className="feature-modern">
                <div className="feature-icon-modern">💬</div>
                <div className="feature-text-modern">
                  <div className="feature-title-modern">Real-time Chat</div>
                  <div className="feature-desc-modern">Instant collaboration</div>
                </div>
              </div>
              <div className="feature-modern">
                <div className="feature-icon-modern">📚</div>
                <div className="feature-text-modern">
                  <div className="feature-title-modern">Course Materials</div>
                  <div className="feature-desc-modern">Access anytime, anywhere</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="login-right-panel">
          <LoginCard onLogin={onLogin} />
        </div>
      </div>
    </div>
  )
}

export default LoginPage
