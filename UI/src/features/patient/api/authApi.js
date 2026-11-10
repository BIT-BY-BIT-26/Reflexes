import { apiClient } from './client';

export const authApi = {
  // POST /api/auth/login
  async login(email, password) {
    try {
      const response = await apiClient.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      if (response.data && response.data.success) {
        return response.data;
      }
      throw new Error(response.data?.msg || 'Invalid credentials');
    } catch (err) {
      const errorMsg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your email and password.';
      throw new Error(errorMsg);
    }
  },

  // POST /api/patients/register
  async register(data) {
    try {
      // Backend patientModel requires gender: ["MALE", "FEMALE", "OTHER"]
      const genderFormatted = (data.gender || 'OTHER').toUpperCase();

      const response = await apiClient.post('/patients/register', {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        gender: genderFormatted,
        dob: data.dob ? new Date(data.dob).toISOString() : new Date('2000-01-01').toISOString(),
        bloodGroup: data.bloodGroup || 'O+',
        phone_number: data.phone || data.phone_number || '',
      });

      if (response.data && response.data.success) {
        return response.data;
      }
      throw new Error(response.data?.msg || 'Registration failed');
    } catch (err) {
      const errorMsg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please check your details.';
      throw new Error(errorMsg);
    }
  },

  // GET /api/auth/me
  async getProfile() {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        'Failed to fetch user profile';
      throw new Error(errorMsg);
    }
  },

  // POST /api/auth/reset_password
  async resetPassword(email, newPassword) {
    try {
      const response = await apiClient.post('/auth/reset_password', {
        email: email.trim().toLowerCase(),
        newPassword,
      });
      return response.data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        'Failed to reset password';
      throw new Error(errorMsg);
    }
  },
};
