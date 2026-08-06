import { useState } from 'react';
import { authAPI } from '../services/api';

/**
 * Example component showing OTP-based login flow
 * This demonstrates the 3-step process:
 * 1. Enter studentId + email → Check if user exists
 * 2. Send OTP to email
 * 3. Enter OTP → Verify and login
 */
function OTPLoginExample() {
  // Form state
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  
  // UI state
  const [step, setStep] = useState(1); // 1: credentials, 2: OTP input
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  /**
   * Step 1: Check if user exists and send OTP
   */
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Step 1: Check if user exists
      const loginResponse = await authAPI.initiateLogin(studentId, email);
      
      if (loginResponse.success) {
        // Step 2: Send OTP to email
        const otpResponse = await authAPI.sendOTP(email);
        
        if (otpResponse.success) {
          setSuccess('✅ OTP sent to your email! Check your inbox.');
          setStep(2); // Move to OTP input step
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 2: Verify OTP and complete login
   */
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Step 3: Verify OTP
      const response = await authAPI.verifyOTP(email, otp);
      
      if (response.success) {
        setCurrentUser(response.data);
        setSuccess('✅ Login successful!');
        // Reset form
        setStudentId('');
        setEmail('');
        setOtp('');
        setStep(1);
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Resend OTP
   */
  const handleResendOTP = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authAPI.sendOTP(email);
      if (response.success) {
        setSuccess('✅ New OTP sent to your email!');
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout
   */
  const handleLogout = () => {
    authAPI.logout();
    setCurrentUser(null);
    setStep(1);
    setOtp('');
  };

  /**
   * Go back to credentials step
   */
  const handleBack = () => {
    setStep(1);
    setOtp('');
    setError('');
    setSuccess('');
  };

  // If user is logged in, show user info
  if (currentUser) {
    return (
      <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ background: '#e8f5e9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h2>✅ Logged In Successfully</h2>
          <div style={{ marginTop: '15px' }}>
            <p><strong>Name:</strong> {currentUser.name}</p>
            <p><strong>Student ID:</strong> {currentUser.studentId}</p>
            <p><strong>Email:</strong> {currentUser.email}</p>
            <p><strong>Group:</strong> {currentUser.group}</p>
            <p><strong>Subject:</strong> {currentUser.subject}</p>
            <p><strong>Role:</strong> {currentUser.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            style={{
              marginTop: '15px',
              padding: '10px 20px',
              background: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>🔐 OTP Login</h1>
      
      {/* Error Message */}
      {error && (
        <div style={{ 
          padding: '12px', 
          background: '#ffebee', 
          color: '#c62828', 
          borderRadius: '4px', 
          marginBottom: '15px',
          border: '1px solid #ef9a9a'
        }}>
          ❌ {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div style={{ 
          padding: '12px', 
          background: '#e8f5e9', 
          color: '#2e7d32', 
          borderRadius: '4px', 
          marginBottom: '15px',
          border: '1px solid #81c784'
        }}>
          {success}
        </div>
      )}

      {/* Step 1: Enter Credentials */}
      {step === 1 && (
        <form onSubmit={handleSendOTP}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Student ID
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g., 2410991309"
              required
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '14px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              University Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., harjot1309.becse24@chitkara.edu.in"
              required
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '14px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              background: loading ? '#ccc' : '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>
      )}

      {/* Step 2: Enter OTP */}
      {step === 2 && (
        <div>
          <div style={{ 
            background: '#e3f2fd', 
            padding: '15px', 
            borderRadius: '4px', 
            marginBottom: '20px',
            border: '1px solid #90caf9'
          }}>
            <p style={{ margin: 0, fontSize: '14px' }}>
              📧 We've sent a 6-digit OTP to <strong>{email}</strong>
            </p>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
              Valid for 5 minutes
            </p>
          </div>

          <form onSubmit={handleVerifyOTP}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Enter OTP
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit code"
                required
                maxLength={6}
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '20px',
                  letterSpacing: '5px',
                  textAlign: 'center',
                  border: '2px solid #1976d2',
                  borderRadius: '4px',
                  boxSizing: 'border-box',
                  fontWeight: 'bold',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              style={{
                width: '100%',
                padding: '12px',
                background: (loading || otp.length !== 6) ? '#ccc' : '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: (loading || otp.length !== 6) ? 'not-allowed' : 'pointer',
                marginBottom: '10px',
              }}
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={handleBack}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'white',
                  color: '#666',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'white',
                  color: '#1976d2',
                  border: '1px solid #1976d2',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              >
                Resend OTP
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Instructions */}
      <div style={{ 
        marginTop: '30px', 
        padding: '15px', 
        background: '#fff3e0', 
        borderRadius: '4px',
        fontSize: '13px',
        border: '1px solid #ffb74d'
      }}>
        <h4 style={{ marginTop: 0 }}>📝 How it works:</h4>
        <ol style={{ margin: '10px 0', paddingLeft: '20px' }}>
          <li>Enter your Student ID and Email</li>
          <li>Click "Send OTP" - you'll receive a 6-digit code via email</li>
          <li>Enter the OTP code to complete login</li>
          <li>OTP expires in 5 minutes</li>
        </ol>
      </div>
    </div>
  );
}

export default OTPLoginExample;
