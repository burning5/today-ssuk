import { create } from 'zustand';
import apiClient from '../services/apiClient';

// Demo mode: always logged in
const DEMO_TOKEN = 'demo-token';
const DEMO_USER = { id: 'demo-user-001', email: 'demo@todayssuk.com', nickname: '하루' };

// Ensure token is set in localStorage for PrivateRoute
if (!localStorage.getItem('token')) {
  localStorage.setItem('token', DEMO_TOKEN);
}

const useAuthStore = create((set) => ({
  user: DEMO_USER,
  token: localStorage.getItem('token') || DEMO_TOKEN,
  loading: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      set({ user: data.user, token: data.token, loading: false });
      return { success: true };
    } catch (error) {
      set({ loading: false });
      return { success: false, error: error.response?.data?.error || '로그인 실패' };
    }
  },

  register: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await apiClient.post('/auth/register', { email, password });
      localStorage.setItem('token', data.token);
      set({ user: data.user, token: data.token, loading: false });
      return { success: true };
    } catch (error) {
      set({ loading: false });
      return { success: false, error: error.response?.data?.error || '회원가입 실패' };
    }
  },

  logout: () => {
    // In demo mode, re-set the token so user stays logged in after "logout"
    localStorage.setItem('token', DEMO_TOKEN);
    set({ user: DEMO_USER, token: DEMO_TOKEN });
  },

  restoreSession: () => {
    const token = localStorage.getItem('token') || DEMO_TOKEN;
    localStorage.setItem('token', token);
    set({ token, user: DEMO_USER });
  },
}));

export default useAuthStore;
