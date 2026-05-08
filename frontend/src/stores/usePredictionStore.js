import { create } from 'zustand';
import apiClient from '../services/apiClient';

const usePredictionStore = create((set) => ({
  recommendations: [],
  inventory: [],
  calendarEvents: [],
  loading: false,

  fetchRecommendations: async () => {
    set({ loading: true });
    try {
      const { data } = await apiClient.get('/predictions/recommendations');
      set({ recommendations: data, loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },

  fetchInventory: async () => {
    set({ loading: true });
    try {
      const { data } = await apiClient.get('/predictions/inventory');
      set({ inventory: data, loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },

  fetchCalendarEvents: async (month, year) => {
    set({ loading: true });
    try {
      const { data } = await apiClient.get(`/predictions/calendar?month=${month}&year=${year}`);
      set({ calendarEvents: data, loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },
}));

export default usePredictionStore;
