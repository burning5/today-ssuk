import { create } from 'zustand';
import apiClient from '../services/apiClient';

const useItemStore = create((set) => ({
  items: [],
  loading: false,

  fetchItems: async () => {
    set({ loading: true });
    try {
      const { data } = await apiClient.get('/items');
      set({ items: data, loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },

  addItem: async (name, emoji, purchaseUrl) => {
    try {
      const { data } = await apiClient.post('/items', { name, emoji, purchaseUrl });
      set((state) => ({ items: [data, ...state.items] }));
      return { success: true };
    } catch (error) {
      const code = error.response?.data?.code;
      const message = error.response?.data?.error || '품목 추가 실패';
      return { success: false, error: message, code };
    }
  },

  deleteItem: async (id) => {
    try {
      await apiClient.delete(`/items/${id}`);
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || '품목 삭제 실패' };
    }
  },
}));

export default useItemStore;
