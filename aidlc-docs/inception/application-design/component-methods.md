# 컴포넌트 메서드 정의

## 1. 백엔드 서비스 메서드

### AuthService

| 메서드 | 입력 | 출력 | 설명 |
|--------|------|------|------|
| register(email, password) | string, string | User | 회원가입 |
| login(email, password) | string, string | { token, user } | 로그인 |
| verifyToken(token) | string | User | JWT 검증 |

### ItemService

| 메서드 | 입력 | 출력 | 설명 |
|--------|------|------|------|
| createItem(userId, name, emoji?, purchaseUrl?) | string, string, string?, string? | Item | 품목 생성 |
| getItems(userId) | string | Item[] | 품목 목록 조회 |
| updateItem(itemId, data) | string, Partial<Item> | Item | 품목 수정 |
| deleteItem(itemId, deleteRecords) | string, boolean | void | 품목 삭제 |

### PurchaseService

| 메서드 | 입력 | 출력 | 설명 |
|--------|------|------|------|
| recordPurchase(itemId) | string | PurchaseRecord | 구매 완료 기록 |
| getPurchaseHistory(itemId) | string | PurchaseRecord[] | 구매 이력 조회 |
| deletePurchase(purchaseId) | string | void | 구매 기록 삭제 |
| getDaysSinceLastPurchase(itemId) | string | number | null | 마지막 구매 후 경과일 |

### PredictionService

| 메서드 | 입력 | 출력 | 설명 |
|--------|------|------|------|
| calculateAverageCycle(itemId) | string | number | null | 평균 소비 주기 계산 |
| getExpectedShortageDate(itemId) | string | Date | null | 부족 예상 시점 계산 |
| getRecommendations(userId) | string | Recommendation[] | 구매 추천 목록 |
| getInventoryStatus(userId) | string | InventoryStatus[] | 재고 현황 목록 |
| getCalendarEvents(userId, month, year) | string, number, number | CalendarEvent[] | 캘린더 이벤트 |
| getRiskLevel(itemId) | string | RiskLevel | 부족 위험도 계산 |

### NotificationService

| 메서드 | 입력 | 출력 | 설명 |
|--------|------|------|------|
| registerToken(userId, token) | string, string | void | 푸시 토큰 등록 |
| getSettings(userId) | string | NotificationSetting | 알림 설정 조회 |
| updateSettings(userId, settings) | string, Partial<NotificationSetting> | NotificationSetting | 알림 설정 수정 |
| sendPushNotification(userId, title, body) | string, string, string | void | 푸시 알림 발송 |

---

## 2. 프론트엔드 스토어 (Zustand)

### useAuthStore

| 메서드/상태 | 타입 | 설명 |
|-------------|------|------|
| user | User | null | 현재 로그인 사용자 |
| token | string | null | JWT 토큰 |
| login(email, password) | async | 로그인 |
| register(email, password) | async | 회원가입 |
| logout() | void | 로그아웃 |

### useItemStore

| 메서드/상태 | 타입 | 설명 |
|-------------|------|------|
| items | Item[] | 품목 목록 |
| fetchItems() | async | 품목 목록 조회 |
| addItem(name, emoji?, url?) | async | 품목 추가 |
| deleteItem(id, deleteRecords) | async | 품목 삭제 |
| updateItem(id, data) | async | 품목 수정 |

### usePurchaseStore

| 메서드/상태 | 타입 | 설명 |
|-------------|------|------|
| recordPurchase(itemId) | async | 구매 완료 기록 |
| getPurchaseHistory(itemId) | async | 구매 이력 조회 |
| deletePurchase(id) | async | 구매 기록 삭제 |

### usePredictionStore

| 메서드/상태 | 타입 | 설명 |
|-------------|------|------|
| recommendations | Recommendation[] | 구매 추천 목록 |
| inventory | InventoryStatus[] | 재고 현황 |
| calendarEvents | CalendarEvent[] | 캘린더 이벤트 |
| fetchRecommendations() | async | 구매 추천 조회 |
| fetchInventory() | async | 재고 현황 조회 |
| fetchCalendarEvents(month, year) | async | 캘린더 이벤트 조회 |

---

## 3. 타입 정의

```typescript
type RiskLevel = 'safe' | 'caution' | 'critical'

interface Recommendation {
  itemId: string
  itemName: string
  emoji: string
  status: 'today' | 'this_week' | 'comfortable'
  expectedShortageDate: Date | null
  averageCycle: number | null
  daysSinceLastPurchase: number | null
}

interface InventoryStatus {
  itemId: string
  itemName: string
  emoji: string
  remainingDays: number | null
  averageCycle: number | null
  riskLevel: RiskLevel
  riskPercentage: number
}

interface CalendarEvent {
  date: Date
  type: 'purchased' | 'recommended' | 'expected'
  itemName: string
  emoji: string
}
```
