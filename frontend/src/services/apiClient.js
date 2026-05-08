// Mock API client for static demo (GitHub Pages deployment)
// Replaces real axios-based API calls with mock data responses

import {
  mockGetRecommendations,
  mockGetInventory,
  mockGetCalendarEvents,
  mockGetItems,
  mockAddItem,
  mockRecordPurchase,
  mockDeleteItem,
  mockLogin,
  mockRegister,
  mockGetNotificationSettings,
  mockPutNotificationSettings,
  mockGetMonthlyReport,
  mockGetPurchaseHistory,
} from './mockData';

// Simulate small network delay for realistic UX
const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

// Route-based mock dispatcher
async function mockRequest(method, url, data) {
  await delay(150 + Math.random() * 200);

  // GET routes
  if (method === 'get') {
    if (url === '/predictions/recommendations') return mockGetRecommendations();
    if (url === '/predictions/inventory') return mockGetInventory();
    if (url.startsWith('/predictions/calendar')) {
      const params = new URLSearchParams(url.split('?')[1]);
      const month = parseInt(params.get('month'));
      const year = parseInt(params.get('year'));
      return mockGetCalendarEvents(month, year);
    }
    if (url === '/items') return mockGetItems();
    if (url === '/notifications/settings') return mockGetNotificationSettings();
    if (url === '/reports/monthly') return mockGetMonthlyReport();
    if (url.startsWith('/purchases/')) {
      const itemId = url.replace('/purchases/', '');
      return mockGetPurchaseHistory(itemId);
    }
  }

  // POST routes
  if (method === 'post') {
    if (url === '/auth/login') return mockLogin(data?.email, data?.password);
    if (url === '/auth/register') return mockRegister(data?.email, data?.password);
    if (url === '/items') return mockAddItem(data?.name, data?.emoji, data?.purchaseUrl);
    if (url === '/purchases') return mockRecordPurchase(data?.itemId, data?.purchasedAt);
  }

  // PUT routes
  if (method === 'put') {
    if (url === '/notifications/settings') return mockPutNotificationSettings(data);
  }

  // DELETE routes
  if (method === 'delete') {
    if (url.startsWith('/items/')) return mockDeleteItem(url.replace('/items/', ''));
  }

  // Fallback
  return Promise.resolve({ data: {} });
}

// Create a mock client that mimics axios interface
const apiClient = {
  get: (url) => mockRequest('get', url),
  post: (url, data) => mockRequest('post', url, data),
  put: (url, data) => mockRequest('put', url, data),
  delete: (url) => mockRequest('delete', url),
};

export default apiClient;
