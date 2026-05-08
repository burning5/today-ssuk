# 프론트엔드 컴포넌트 설계 - Frontend

## 네비게이션 구조

```
App
├── AuthStack (미인증 시)
│   ├── LoginScreen
│   └── RegisterScreen
└── MainTab (인증 후)
    ├── HomeScreen (홈)
    ├── CalendarScreen (캘린더)
    ├── InventoryScreen (재고)
    └── SettingsScreen (설정)
```

---

## 화면별 컴포넌트 상세

### LoginScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| EmailInput | - | email: string | 이메일 입력 |
| PasswordInput | - | password: string | 비밀번호 입력 |
| LoginButton | - | loading: boolean | 로그인 API 호출 |
| RegisterLink | - | - | RegisterScreen 이동 |

**검증 규칙**: 이메일 형식 검증, 비밀번호 6자 이상

---

### RegisterScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| EmailInput | - | email: string | 이메일 입력 |
| PasswordInput | - | password: string | 비밀번호 입력 |
| ConfirmPasswordInput | - | confirmPassword: string | 비밀번호 확인 |
| RegisterButton | - | loading: boolean | 회원가입 API 호출 |

**검증 규칙**: 이메일 형식, 비밀번호 6자 이상, 비밀번호 일치 확인

---

### HomeScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| RecommendationList | recommendations[] | - | 추천 목록 표시 |
| RecommendationCard | item, status, risk | - | 개별 추천 카드 |
| PurchaseButton | itemId | loading | 구매 완료 API 호출 |
| RiskBadge | riskLevel | - | 위험도 배지 (색상별) |
| ShopButton | purchaseUrl | - | 외부 URL 오픈 |

**데이터 흐름**:
- 화면 진입 시 `usePredictionStore.fetchRecommendations()` 호출
- 구매 완료 시 `usePurchaseStore.recordPurchase(itemId)` → 추천 목록 새로고침

**위험도 배지 색상**:
- safe: 초록색 (#4CAF50)
- caution: 주황색 (#FF9800)
- critical: 빨간색 (#F44336)

---

### CalendarScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| MonthNavigator | - | currentMonth, currentYear | 월 이동 |
| CalendarGrid | events[] | selectedDate | 월간 캘린더 |
| CalendarDay | date, events[] | - | 개별 날짜 셀 |
| EventList | events[] | - | 선택 날짜의 이벤트 목록 |
| EventItem | event | - | 개별 이벤트 (아이콘+텍스트) |

**이벤트 아이콘**:
- purchased: ✅
- recommended: 🛒
- expected: 📌

**데이터 흐름**:
- 월 변경 시 `usePredictionStore.fetchCalendarEvents(month, year)` 호출
- 날짜 선택 시 해당 날짜의 이벤트 필터링

---

### InventoryScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| InventoryList | items[] | - | 재고 목록 표시 |
| InventoryCard | item, status | - | 품목별 재고 카드 |
| RiskBar | riskPercentage | - | 위험도 프로그레스 바 |
| AddItemModal | - | visible, name, emoji, url | 품목 추가 모달 |
| ItemActions | itemId | - | 수정/삭제 액션 |

**데이터 흐름**:
- 화면 진입 시 `usePredictionStore.fetchInventory()` + `useItemStore.fetchItems()` 호출
- 품목 추가 시 `useItemStore.addItem()` → 목록 새로고침
- 품목 삭제 시 확인 다이얼로그 → `useItemStore.deleteItem(id, deleteRecords)`

---

### SettingsScreen

| 컴포넌트 | Props | 상태 | 동작 |
|----------|-------|------|------|
| PushToggle | - | pushEnabled: boolean | 푸시 ON/OFF |
| NightModeToggle | - | nightMode: boolean | 야간 제한 ON/OFF |
| LogoutButton | - | - | 로그아웃 처리 |

**데이터 흐름**:
- 화면 진입 시 알림 설정 조회
- 토글 변경 시 즉시 서버 업데이트

---

## 공통 컴포넌트

| 컴포넌트 | 용도 |
|----------|------|
| LoadingSpinner | API 호출 중 로딩 표시 |
| ErrorToast | 에러 메시지 토스트 |
| ConfirmDialog | 삭제 확인 다이얼로그 |
| EmptyState | 데이터 없을 때 안내 메시지 |

---

## API 연동 매핑

| 화면 | 백엔드 엔드포인트 |
|------|-------------------|
| LoginScreen | POST /api/auth/login |
| RegisterScreen | POST /api/auth/register |
| HomeScreen | GET /api/predictions/recommendations, POST /api/purchases |
| CalendarScreen | GET /api/predictions/calendar |
| InventoryScreen | GET /api/predictions/inventory, GET/POST/PUT/DELETE /api/items |
| SettingsScreen | GET/PUT /api/notifications/settings |
