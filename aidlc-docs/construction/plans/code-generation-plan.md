# 코드 생성 계획

## 유닛 컨텍스트
- **워크스페이스 루트**: /home/ec2-user/environment/table-order
- **프로젝트 타입**: Greenfield multi-unit (모노레포)
- **유닛 1**: Backend (`/backend`)
- **유닛 2**: Frontend (`/frontend`)
- **개발 방식**: 동시 개발

---

## 코드 생성 단계

### Backend 유닛

- [x] **Step 1**: 프로젝트 구조 초기화 (package.json, .env.example, 디렉토리 생성)
- [x] **Step 2**: Prisma 스키마 정의 (schema.prisma - User, Item, PurchaseRecord, NotificationSetting)
- [x] **Step 3**: Express 앱 설정 (app.js - 미들웨어, 라우터 등록)
- [x] **Step 4**: 인증 미들웨어 (authMiddleware.js) + 에러 핸들러 (errorHandler.js)
- [x] **Step 5**: AuthService + AuthController (회원가입, 로그인, JWT)
- [x] **Step 6**: ItemService + ItemController (품목 CRUD, 이모지 매핑)
- [x] **Step 7**: PurchaseService + PurchaseController (구매 기록 CRUD)
- [x] **Step 8**: PredictionService + PredictionController (AI 소비 주기, 추천, 위험도, 캘린더)
- [x] **Step 9**: NotificationService + NotificationController (푸시 토큰, 알림 설정)
- [x] **Step 10**: 라우트 통합 (routes/index.js)
- [x] **Step 11**: Backend 단위 테스트 (PredictionService 핵심 로직)
- [ ] **Step 12**: Backend 문서 (API 요약) - 스킵 (services.md에 이미 문서화됨)

### Frontend 유닛

- [x] **Step 13**: 프로젝트 구조 초기화 (Expo 프로젝트, package.json)
- [x] **Step 14**: API 클라이언트 (apiClient.js) + 알림 서비스 (notificationService.js)
- [x] **Step 15**: Zustand 스토어 (useAuthStore, useItemStore, usePurchaseStore, usePredictionStore)
- [x] **Step 16**: 네비게이션 설정 (AppNavigator.jsx)
- [x] **Step 17**: 인증 화면 (LoginScreen, RegisterScreen)
- [x] **Step 18**: 홈 화면 (HomeScreen - 추천, 위험도, 구매 완료)
- [x] **Step 19**: 캘린더 화면 (CalendarScreen)
- [x] **Step 20**: 재고 화면 (InventoryScreen - 품목 관리, 재고 현황)
- [x] **Step 21**: 설정 화면 (SettingsScreen)
- [x] **Step 22**: App.jsx (루트 컴포넌트)

---

## 기능-스텝 매핑

| 기능 | Backend Step | Frontend Step |
|------|:-----------:|:------------:|
| 인증 | 5 | 15, 17 |
| 품목 관리 | 6 | 15, 20 |
| 구매 기록 | 7 | 15, 18 |
| AI 예측/추천 | 8 | 15, 18 |
| 캘린더 | 8 | 19 |
| 재고 현황 | 8 | 20 |
| 알림 | 9 | 14 |

---

## 총 22단계, 양 유닛 동시 완성
