/**
 * API Service for UConnect Backend
 * Base URL: configured via VITE_BACKEND_URL environment variable
 */

const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api`;

/**
 * Helper function to handle API responses
 */
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  
  return data;
};

/**
 * Authentication API (OTP-based)
 */
export const authAPI = {
  /**
   * Step 1: Initiate login - Check if user exists
   * @param {string} studentId - Student ID
   * @param {string} email - University email
   * @returns {Promise} Response indicating if user exists
   */
  initiateLogin: async (studentId, email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentId, email }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      console.error('Login initiation error:', error);
      throw error;
    }
  },

  /**
   * Step 2: Send OTP to email
   * @param {string} email - University email
   * @returns {Promise} Response indicating OTP sent
   */
  sendOTP: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      console.error('Send OTP error:', error);
      throw error;
    }
  },

  /**
   * Step 3: Verify OTP and complete login
   * @param {string} email - University email
   * @param {string} otp - 6-digit OTP code
   * @returns {Promise} User data if successful
   */
  verifyOTP: async (email, otp) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });
      
      const data = await handleResponse(response);
      
      // Store user in localStorage on successful login
      if (data.success && data.data) {
        localStorage.setItem('user', JSON.stringify(data.data));
      }
      
      return data;
    } catch (error) {
      console.error('OTP verification error:', error);
      throw error;
    }
  },

  /**
   * Logout user (clear localStorage)
   */
  logout: () => {
    localStorage.removeItem('user');
  },

  /**
   * Get current logged-in user from localStorage
   * @returns {Object|null} User object or null
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

/**
 * Users API
 */
export const usersAPI = {
  /**
   * Get all users
   * @returns {Promise} Array of users
   */
  getAllUsers: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  /**
   * Get user by ID
   * @param {string} id - User MongoDB ID
   * @returns {Promise} User object
   */
  getUserById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  },

  /**
   * Get users by group
   * @param {string} group - Group name (e.g., 'G17', 'G18')
   * @returns {Promise} Array of users in the group
   */
  getUsersByGroup: async (group) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/group/${group}`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching users by group:', error);
      throw error;
    }
  },
};

/**
 * Health Check API
 */
export const healthAPI = {
  /**
   * Check if backend server is running
   * @returns {Promise} Server status
   */
  checkHealth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },
};
