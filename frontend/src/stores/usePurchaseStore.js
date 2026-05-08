import { create } from 'zustand';
import apiClient from '../services/apiClient';

const usePurchaseStore = create(() => ({
  recordPurchase: async (itemId, purchasedAt) => {
    try {
      const body = { itemId };
      if (purchasedAt) body.purchasedAt = purchasedAt;
      await apiClient.post('/purchases', body);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || '구매 기록 실패' };
    }
  },
}));

export default usePurchaseStore;
