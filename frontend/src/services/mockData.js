// Mock data for static GitHub Pages demo
// All dates are relative to "today" so the demo always looks fresh

const today = new Date();
const todayStr = today.toISOString().split('T')[0];

function daysAgo(n) {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function daysFromNow(n) {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

// 14 items with diverse stock levels
const ITEMS = [
  { id: 'item-01', name: '생수 2L', emoji: '💧', purchaseUrl: 'https://example.com/water' },
  { id: 'item-02', name: '화장지 30롤', emoji: '🧻', purchaseUrl: 'https://example.com/tissue' },
  { id: 'item-03', name: '쌀 10kg', emoji: '🍚', purchaseUrl: 'https://example.com/rice' },
  { id: 'item-04', name: '강아지 사료', emoji: '🐶', purchaseUrl: 'https://example.com/dogfood' },
  { id: 'item-05', name: '강아지 배변패드', emoji: '🐾', purchaseUrl: 'https://example.com/pad' },
  { id: 'item-06', name: '원두커피', emoji: '☕', purchaseUrl: 'https://example.com/coffee' },
  { id: 'item-07', name: '우유 1L', emoji: '🥛', purchaseUrl: 'https://example.com/milk' },
  { id: 'item-08', name: '세탁세제', emoji: '🫧', purchaseUrl: 'https://example.com/detergent' },
  { id: 'item-09', name: '샴푸', emoji: '🧴', purchaseUrl: 'https://example.com/shampoo' },
  { id: 'item-10', name: '치약', emoji: '🪥', purchaseUrl: 'https://example.com/toothpaste' },
  { id: 'item-11', name: '마스크팩', emoji: '🧖', purchaseUrl: 'https://example.com/mask' },
  { id: 'item-12', name: '계란 30구', emoji: '🥚', purchaseUrl: 'https://example.com/eggs' },
  { id: 'item-13', name: '스킨로션', emoji: '✨', purchaseUrl: 'https://example.com/lotion' },
  { id: 'item-14', name: '비타민C', emoji: '🍋', purchaseUrl: 'https://example.com/vitamin' },
];

// Recommendations sorted by risk (highest first)
const RECOMMENDATIONS = [
  {
    itemId: 'item-03', itemName: '쌀 10kg', emoji: '🍚',
    riskPercentage: 105, averageCycle: 31.5, daysSinceLastPurchase: 33,
    lastPurchaseDate: daysAgo(33),
    expectedShortageDate: daysAgo(1),
    status: 'today',
  },
  {
    itemId: 'item-05', itemName: '강아지 배변패드', emoji: '🐾',
    riskPercentage: 102, averageCycle: 9.8, daysSinceLastPurchase: 10,
    lastPurchaseDate: daysAgo(10),
    expectedShortageDate: daysAgo(0),
    status: 'today',
  },
  {
    itemId: 'item-04', itemName: '강아지 사료', emoji: '🐶',
    riskPercentage: 100, averageCycle: 17, daysSinceLastPurchase: 17,
    lastPurchaseDate: daysAgo(17),
    expectedShortageDate: todayStr,
    status: 'today',
  },
  {
    itemId: 'item-02', itemName: '화장지 30롤', emoji: '🧻',
    riskPercentage: 93, averageCycle: 28, daysSinceLastPurchase: 26,
    lastPurchaseDate: daysAgo(26),
    expectedShortageDate: daysFromNow(2),
    status: 'this_week',
  },
  {
    itemId: 'item-06', itemName: '원두커피', emoji: '☕',
    riskPercentage: 88, averageCycle: 20.5, daysSinceLastPurchase: 18,
    lastPurchaseDate: daysAgo(18),
    expectedShortageDate: daysFromNow(3),
    status: 'this_week',
  },
  {
    itemId: 'item-01', itemName: '생수 2L', emoji: '💧',
    riskPercentage: 87, averageCycle: 7, daysSinceLastPurchase: 6,
    lastPurchaseDate: daysAgo(6),
    expectedShortageDate: daysFromNow(1),
    status: 'this_week',
  },
  {
    itemId: 'item-07', itemName: '우유 1L', emoji: '🥛',
    riskPercentage: 85, averageCycle: 4.7, daysSinceLastPurchase: 4,
    lastPurchaseDate: daysAgo(4),
    expectedShortageDate: daysFromNow(1),
    status: 'this_week',
  },
  {
    itemId: 'item-08', itemName: '세탁세제', emoji: '🫧',
    riskPercentage: 83, averageCycle: 42, daysSinceLastPurchase: 35,
    lastPurchaseDate: daysAgo(35),
    expectedShortageDate: daysFromNow(7),
    status: 'this_week',
  },
  {
    itemId: 'item-09', itemName: '샴푸', emoji: '🧴',
    riskPercentage: 57, averageCycle: 44, daysSinceLastPurchase: 25,
    lastPurchaseDate: daysAgo(25),
    expectedShortageDate: daysFromNow(19),
    status: 'upcoming',
  },
  {
    itemId: 'item-10', itemName: '치약', emoji: '🪥',
    riskPercentage: 43, averageCycle: 70, daysSinceLastPurchase: 30,
    lastPurchaseDate: daysAgo(30),
    expectedShortageDate: daysFromNow(40),
    status: 'upcoming',
  },
  {
    itemId: 'item-11', itemName: '마스크팩', emoji: '🧖',
    riskPercentage: 22, averageCycle: 9.3, daysSinceLastPurchase: 2,
    lastPurchaseDate: daysAgo(2),
    expectedShortageDate: daysFromNow(7),
    status: 'safe',
  },
  {
    itemId: 'item-12', itemName: '계란 30구', emoji: '🥚',
    riskPercentage: 21, averageCycle: 14, daysSinceLastPurchase: 3,
    lastPurchaseDate: daysAgo(3),
    expectedShortageDate: daysFromNow(11),
    status: 'safe',
  },
  {
    itemId: 'item-13', itemName: '스킨로션', emoji: '✨',
    riskPercentage: 17, averageCycle: 46, daysSinceLastPurchase: 8,
    lastPurchaseDate: daysAgo(8),
    expectedShortageDate: daysFromNow(38),
    status: 'safe',
  },
  {
    itemId: 'item-14', itemName: '비타민C', emoji: '🍋',
    riskPercentage: 16, averageCycle: 30.5, daysSinceLastPurchase: 5,
    lastPurchaseDate: daysAgo(5),
    expectedShortageDate: daysFromNow(26),
    status: 'safe',
  },
];

// Inventory view (same data, slightly different shape)
const INVENTORY = RECOMMENDATIONS.map((r) => ({
  itemId: r.itemId,
  itemName: r.itemName,
  emoji: r.emoji,
  riskPercentage: r.riskPercentage,
  averageCycle: r.averageCycle,
  remainingDays: (() => {
    if (!r.expectedShortageDate) return null;
    const diff = Math.ceil((new Date(r.expectedShortageDate) - today) / (1000 * 60 * 60 * 24));
    return diff < 0 ? 0 : diff;
  })(),
}));

// Calendar events for current month (May 2026)
function generateCalendarEvents(month, year) {
  const events = [];
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Add some past purchase events
  if (month === currentMonth && year === currentYear) {
    events.push(
      { date: `${year}-${String(month).padStart(2, '0')}-02`, type: 'purchased', itemName: '마스크팩', emoji: '🧖' },
      { date: `${year}-${String(month).padStart(2, '0')}-03`, type: 'purchased', itemName: '우유 1L', emoji: '🥛' },
      { date: `${year}-${String(month).padStart(2, '0')}-04`, type: 'purchased', itemName: '계란 30구', emoji: '🥚' },
      { date: `${year}-${String(month).padStart(2, '0')}-05`, type: 'purchased', itemName: '비타민C', emoji: '🍋' },
      { date: `${year}-${String(month).padStart(2, '0')}-06`, type: 'purchased', itemName: '생수 2L', emoji: '💧' },
      { date: `${year}-${String(month).padStart(2, '0')}-07`, type: 'purchased', itemName: '우유 1L', emoji: '🥛' },
    );

    // Add recommended (future) purchase events
    const todayDate = now.getDate();
    if (todayDate + 1 <= 28) {
      events.push(
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 1).padStart(2, '0')}`, type: 'recommended', itemName: '생수 2L', emoji: '💧' },
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 1).padStart(2, '0')}`, type: 'recommended', itemName: '강아지 배변패드', emoji: '🐾' },
      );
    }
    if (todayDate + 2 <= 28) {
      events.push(
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 2).padStart(2, '0')}`, type: 'recommended', itemName: '화장지 30롤', emoji: '🧻' },
      );
    }
    if (todayDate + 3 <= 28) {
      events.push(
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 3).padStart(2, '0')}`, type: 'recommended', itemName: '원두커피', emoji: '☕' },
      );
    }
    if (todayDate + 7 <= 31) {
      events.push(
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 7).padStart(2, '0')}`, type: 'expected', itemName: '세탁세제', emoji: '🫧' },
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 7).padStart(2, '0')}`, type: 'expected', itemName: '마스크팩', emoji: '🧖' },
      );
    }
    if (todayDate + 11 <= 31) {
      events.push(
        { date: `${year}-${String(month).padStart(2, '0')}-${String(todayDate + 11).padStart(2, '0')}`, type: 'expected', itemName: '계란 30구', emoji: '🥚' },
      );
    }
  }

  // For previous month, generate some purchase events
  if ((month === currentMonth - 1 && year === currentYear) || (currentMonth === 1 && month === 12 && year === currentYear - 1)) {
    events.push(
      { date: `${year}-${String(month).padStart(2, '0')}-05`, type: 'purchased', itemName: '생수 2L', emoji: '💧' },
      { date: `${year}-${String(month).padStart(2, '0')}-08`, type: 'purchased', itemName: '쌀 10kg', emoji: '🍚' },
      { date: `${year}-${String(month).padStart(2, '0')}-10`, type: 'purchased', itemName: '우유 1L', emoji: '🥛' },
      { date: `${year}-${String(month).padStart(2, '0')}-12`, type: 'purchased', itemName: '화장지 30롤', emoji: '🧻' },
      { date: `${year}-${String(month).padStart(2, '0')}-14`, type: 'purchased', itemName: '우유 1L', emoji: '🥛' },
      { date: `${year}-${String(month).padStart(2, '0')}-15`, type: 'purchased', itemName: '마스크팩', emoji: '🧖' },
      { date: `${year}-${String(month).padStart(2, '0')}-18`, type: 'purchased', itemName: '우유 1L', emoji: '🥛' },
      { date: `${year}-${String(month).padStart(2, '0')}-20`, type: 'purchased', itemName: '강아지 사료', emoji: '🐶' },
      { date: `${year}-${String(month).padStart(2, '0')}-22`, type: 'purchased', itemName: '강아지 배변패드', emoji: '🐾' },
      { date: `${year}-${String(month).padStart(2, '0')}-24`, type: 'purchased', itemName: '마스크팩', emoji: '🧖' },
      { date: `${year}-${String(month).padStart(2, '0')}-25`, type: 'purchased', itemName: '생수 2L', emoji: '💧' },
      { date: `${year}-${String(month).padStart(2, '0')}-28`, type: 'purchased', itemName: '원두커피', emoji: '☕' },
    );
  }

  return events;
}

// Purchase history (per item)
function generatePurchaseHistory(itemId) {
  const item = RECOMMENDATIONS.find((r) => r.itemId === itemId);
  if (!item || !item.averageCycle) return [];

  const history = [];
  const cycle = item.averageCycle;
  let date = new Date(item.lastPurchaseDate);

  // Generate 5-8 past purchase records
  const count = Math.floor(Math.random() * 4) + 5;
  for (let i = 0; i < count; i++) {
    history.push({
      id: `purchase-${itemId}-${i}`,
      itemId,
      purchasedAt: date.toISOString(),
    });
    // Go back roughly one cycle (with some variance)
    const variance = Math.round((Math.random() - 0.5) * cycle * 0.3);
    date = new Date(date);
    date.setDate(date.getDate() - (cycle + variance));
  }

  return history;
}

// Monthly report
function generateMonthlyReport() {
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  const daysInMonth = new Date(year, month, 0).getDate();

  // Category breakdown - items with purchases this month
  const categoryBreakdown = [
    { itemId: 'item-07', itemName: '우유 1L', emoji: '🥛', count: 4 },
    { itemId: 'item-11', itemName: '마스크팩', emoji: '🧖', count: 3 },
    { itemId: 'item-01', itemName: '생수 2L', emoji: '💧', count: 2 },
    { itemId: 'item-12', itemName: '계란 30구', emoji: '🥚', count: 2 },
    { itemId: 'item-14', itemName: '비타민C', emoji: '🍋', count: 1 },
    { itemId: 'item-05', itemName: '강아지 배변패드', emoji: '🐾', count: 1 },
  ];

  const totalPurchases = categoryBreakdown.reduce((sum, c) => sum + c.count, 0);

  // Daily activity
  const dailyActivity = [];
  for (let day = 1; day <= daysInMonth; day++) {
    let count = 0;
    if (day === 2) count = 1;
    if (day === 3) count = 1;
    if (day === 4) count = 1;
    if (day === 5) count = 1;
    if (day === 6) count = 2;
    if (day === 7) count = 1;
    // Some additional activity later in month
    if (day === 10) count = 1;
    if (day === 14) count = 2;
    if (day === 18) count = 1;
    if (day === 22) count = 1;
    dailyActivity.push({ day, count });
  }

  return {
    year,
    month,
    totalPurchases,
    categoryBreakdown,
    dailyActivity,
  };
}

// Notification settings
const DEFAULT_NOTIFICATION_SETTINGS = {
  pushEnabled: true,
  nightMode: true,
};

// Demo user
const DEMO_USER = {
  id: 'demo-user-001',
  email: 'demo@todayssuk.com',
  nickname: '하루',
};

// --- Mock API functions ---

export function mockGetRecommendations() {
  return Promise.resolve({ data: RECOMMENDATIONS });
}

export function mockGetInventory() {
  return Promise.resolve({ data: INVENTORY });
}

export function mockGetCalendarEvents(month, year) {
  const events = generateCalendarEvents(month, year);
  return Promise.resolve({ data: events });
}

export function mockGetItems() {
  return Promise.resolve({ data: ITEMS });
}

export function mockAddItem(name, emoji, purchaseUrl) {
  // Always return PREMIUM_REQUIRED since we already have 14 items (> 5)
  return Promise.reject({
    response: {
      data: { error: '무료 플랜은 5개까지만 등록할 수 있어요', code: 'PREMIUM_REQUIRED' },
      status: 403,
    },
  });
}

export function mockRecordPurchase(itemId, purchasedAt) {
  return Promise.resolve({ data: { success: true, id: `purchase-${Date.now()}` } });
}

export function mockDeleteItem(id) {
  return Promise.resolve({ data: { success: true } });
}

export function mockLogin(email, password) {
  return Promise.resolve({
    data: { token: 'demo-token', user: DEMO_USER },
  });
}

export function mockRegister(email, password) {
  return Promise.resolve({
    data: { token: 'demo-token', user: DEMO_USER },
  });
}

export function mockGetNotificationSettings() {
  return Promise.resolve({ data: DEFAULT_NOTIFICATION_SETTINGS });
}

export function mockPutNotificationSettings(settings) {
  return Promise.resolve({ data: { ...DEFAULT_NOTIFICATION_SETTINGS, ...settings } });
}

export function mockGetMonthlyReport() {
  return Promise.resolve({ data: generateMonthlyReport() });
}

export function mockGetPurchaseHistory(itemId) {
  return Promise.resolve({ data: generatePurchaseHistory(itemId) });
}

export { ITEMS, RECOMMENDATIONS, INVENTORY, DEMO_USER };
