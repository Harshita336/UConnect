import { useState, useEffect } from 'react';
import { authAPI, usersAPI, healthAPI } from '../services/api';

/**
 * Example component showing how to use the backend API
 * This is a reference implementation - integrate these patterns into your existing components
 */
function APIUsageExample() {
  const [users, setUsers] = useState([]);
  const [groupUsers, setGroupUsers] = useState([]);
  const [loginForm, setLoginForm] = useState({ studentId: '', email: '' });
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [serverStatus, setServerStatus] = useState('');

  // Check server health on component mount
  useEffect(() => {
    checkServerHealth();
    // Check if user is already logged in
    const user = authAPI.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  /**
   * Check if backend server is running
   */
  const checkServerHealth = async () => {
    try {
      const response = await healthAPI.checkHealth();
      setServerStatus(response.success ? '✅ Server is running' : '❌ Server error');
    } catch (err) {
      setServerStatus('❌ Server is not running. Start backend with: cd backend && npm run dev');
    }
  };

  /**
   * Handle login form submission
   */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(loginForm.studentId, loginForm.email);
      
      if (response.success) {
        setCurrentUser(response.data);
        alert('Login successful!');
        // Reset form
        setLoginForm({ studentId: '', email: '' });
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    authAPI.logout();
    setCurrentUser(null);
    alert('Logged out successfully');
  };

  /**
   * Fetch all users from database
   */
  const fetchAllUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await usersAPI.getAllUsers();
      setUsers(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch users by group (e.g., G17, G18)
   */
  const fetchUsersByGroup = async (group) => {
    setLoading(true);
    setError('');

    try {
      const response = await usersAPI.getUsersByGroup(group);
      setGroupUsers(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch users by group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🔌 Backend API Integration Example</h1>
      
      {/* Server Status */}
      <div style={{ padding: '10px', background: '#f0f0f0', marginBottom: '20px', borderRadius: '5px' }}>
        <strong>Server Status:</strong> {serverStatus}
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ padding: '10px', background: '#ffebee', color: '#c62828', marginBottom: '20px', borderRadius: '5px' }}>
          ❌ {error}
        </div>
      )}

      {/* Current User Display */}
      {currentUser && (
        <div style={{ padding: '15px', background: '#e8f5e9', marginBottom: '20px', borderRadius: '5px' }}>
          <h3>👤 Logged In User</h3>
          <p><strong>Name:</strong> {currentUser.name}</p>
          <p><strong>Student ID:</strong> {currentUser.studentId}</p>
          <p><strong>Email:</strong> {currentUser.email}</p>
          <p><strong>Group:</strong> {currentUser.group}</p>
          <p><strong>Role:</strong> {currentUser.role}</p>
          <button onClick={handleLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      )}

      {/* Login Form */}
      {!currentUser && (
        <div style={{ marginBottom: '30px' }}>
          <h2>🔐 Login</h2>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px' }}>
            <input
              type="text"
              placeholder="Student ID (e.g., 2410991309)"
              value={loginForm.studentId}
              onChange={(e) => setLoginForm({ ...loginForm, studentId: e.target.value })}
              required
              style={{ padding: '10px', fontSize: '14px' }}
            />
            <input
              type="email"
              placeholder="Email (e.g., harjot1309.becse24@chitkara.edu.in)"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
              style={{ padding: '10px', fontSize: '14px' }}
            />
            <button 
              type="submit" 
              disabled={loading}
              style={{ padding: '10px', cursor: 'pointer', background: '#1976d2', color: 'white', border: 'none', borderRadius: '4px' }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      )}

      {/* Fetch All Users */}
      <div style={{ marginBottom: '30px' }}>
        <h2>👥 All Users</h2>
        <button 
          onClick={fetchAllUsers} 
          disabled={loading}
          style={{ padding: '10px 20px', cursor: 'pointer', marginBottom: '10px' }}
        >
          {loading ? 'Loading...' : 'Fetch All Users'}
        </button>
        
        {users.length > 0 && (
          <div>
            <p><strong>Total Users:</strong> {users.length}</p>
            <ul style={{ maxHeight: '200px', overflow: 'auto', background: '#f5f5f5', padding: '10px' }}>
              {users.map((user) => (
                <li key={user._id} style={{ marginBottom: '5px' }}>
                  {user.name} - {user.studentId} - {user.group}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Fetch Users by Group */}
      <div style={{ marginBottom: '30px' }}>
        <h2>🎯 Users by Group</h2>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <button 
            onClick={() => fetchUsersByGroup('G17')} 
            disabled={loading}
            style={{ padding: '10px 20px', cursor: 'pointer' }}
          >
            Fetch G17 Users
          </button>
          <button 
            onClick={() => fetchUsersByGroup('G18')} 
            disabled={loading}
            style={{ padding: '10px 20px', cursor: 'pointer' }}
          >
            Fetch G18 Users
          </button>
        </div>
        
        {groupUsers.length > 0 && (
          <div>
            <p><strong>Users Found:</strong> {groupUsers.length}</p>
            <ul style={{ maxHeight: '200px', overflow: 'auto', background: '#f5f5f5', padding: '10px' }}>
              {groupUsers.map((user) => (
                <li key={user._id} style={{ marginBottom: '5px' }}>
                  {user.name} - {user.studentId} - {user.email}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Integration Instructions */}
      <div style={{ marginTop: '40px', padding: '20px', background: '#fff3e0', borderRadius: '5px' }}>
        <h3>📚 How to Integrate into Your App</h3>
        <ol style={{ lineHeight: '1.8' }}>
          <li>Import the API functions: <code>import {'{ authAPI, usersAPI }'} from './services/api'</code></li>
          <li>Use <code>authAPI.login(studentId, email)</code> in your Login component</li>
          <li>Use <code>authAPI.getCurrentUser()</code> to check if user is logged in</li>
          <li>Use <code>usersAPI.getUsersByGroup('G17')</code> to fetch group data</li>
          <li>User data is automatically stored in localStorage on login</li>
          <li>Replace hardcoded data with API calls in your existing components</li>
        </ol>
      </div>
    </div>
  );
}

export default APIUsageExample;
