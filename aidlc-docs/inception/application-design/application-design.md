# 애플리케이션 설계 - 통합 문서

## 기술 스택 확정

| 구분 | 기술 |
|------|------|
| 프론트엔드 | React Native (Expo) |
| 상태 관리 | Zustand |
| 백엔드 | Express.js |
| ORM | Prisma |
| 데이터베이스 | PostgreSQL |
| 인증 | JWT (jsonwebtoken + bcrypt) |
| 알림 | Expo Notifications + Expo Push API |
| API 패턴 | REST |

---

## 시스템 아키텍처

```
+-------------------+         +-------------------+         +------------+
|  React Native     |  REST   |  Express.js       |  Prisma |            |
|  (Expo)           | ------> |  Server           | ------> | PostgreSQL |
|                   |  API    |                   |         |            |
+-------------------+         +-------------------+         +------------+
        |                             |
        |                             |
        v                             v
+-------------------+         +-------------------+
| Expo              |         | Expo Push API     |
| Notifications     | <------ | (알림 발송)       |
+-------------------+         +-------------------+
```

---

## 프론트엔드 구조

### 화면 (Screens)
- HomeScreen - 구매 추천, 위험도, 구매 완료
- CalendarScreen - 월간 캘린더
- InventoryScreen - 재고 현황, 품목 관리
- SettingsScreen - 알림 설정

### 스토어 (Zustand)
- useAuthStore - 인증 상태
- useItemStore - 품목 데이터
- usePurchaseStore - 구매 기록
- usePredictionStore - 예측/추천 데이터

---

## 백엔드 구조

### 컨트롤러
- AuthController (/api/auth)
- ItemController (/api/items)
- PurchaseController (/api/purchases)
- PredictionController (/api/predictions)
- NotificationController (/api/notifications)

### 서비스
- AuthService - 인증 로직
- ItemService - 품목 관리
- PurchaseService - 구매 기록 관리
- PredictionService - AI 예측 (핵심)
- NotificationService - 알림 관리

### 핵심 알고리즘 (PredictionService)
- 평균 소비 주기 = 구매 간격들의 평균
- 부족 예상일 = 마지막 구매일 + 평균 주기
- 위험도 = (경과일 / 평균 주기) × 100%
  - 0~50%: 충분 (safe)
  - 50~80%: 주의 (caution)
  - 80%+: 부족 임박 (critical)

---

## 데이터 모델

### User
- id (UUID, PK)
- email (unique)
- passwordHash
- createdAt

### Item
- id (UUID, PK)
- userId (FK → User)
- name
- emoji
- purchaseUrl (nullable)
- createdAt

### PurchaseRecord
- id (UUID, PK)
- itemId (FK → Item)
- purchasedAt (Date)
- createdAt

### NotificationSetting
- id (UUID, PK)
- userId (FK → User, unique)
- pushEnabled (boolean, default true)
- nightMode (boolean, default true)
- pushToken (nullable)
- createdAt

---

## API 엔드포인트 요약

| 그룹 | 메서드 | 경로 | 인증 |
|------|--------|------|------|
| 인증 | POST | /api/auth/register | 불필요 |
| 인증 | POST | /api/auth/login | 불필요 |
| 품목 | GET | /api/items | 필요 |
| 품목 | POST | /api/items | 필요 |
| 품목 | PUT | /api/items/:id | 필요 |
| 품목 | DELETE | /api/items/:id | 필요 |
| 구매 | GET | /api/purchases/:itemId | 필요 |
| 구매 | POST | /api/purchases | 필요 |
| 구매 | DELETE | /api/purchases/:id | 필요 |
| 예측 | GET | /api/predictions/recommendations | 필요 |
| 예측 | GET | /api/predictions/inventory | 필요 |
| 예측 | GET | /api/predictions/calendar | 필요 |
| 알림 | POST | /api/notifications/token | 필요 |
| 알림 | GET | /api/notifications/settings | 필요 |
| 알림 | PUT | /api/notifications/settings | 필요 |
