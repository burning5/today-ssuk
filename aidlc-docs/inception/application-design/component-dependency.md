# 컴포넌트 의존성 관계

## 의존성 매트릭스

### 백엔드 서비스 간 의존성

| 서비스 | AuthService | ItemService | PurchaseService | PredictionService | NotificationService |
|--------|:-----------:|:-----------:|:---------------:|:-----------------:|:-------------------:|
| AuthService | - | | | | |
| ItemService | | - | ○ | | |
| PurchaseService | | | - | | |
| PredictionService | | ○ | ● | - | |
| NotificationService | | | | ○ | - |

- ● 강한 의존 (핵심 데이터 제공)
- ○ 약한 의존 (부가 기능)

---

## 데이터 흐름

```
[사용자 구매 완료]
       |
       v
PurchaseService.recordPurchase()
       |
       v
[PurchaseRecord 저장]
       |
       v
PredictionService.calculateAverageCycle()
       |
       v
PredictionService.getExpectedShortageDate()
       |
       v
PredictionService.getRiskLevel()
       |
       v
[부족 임박 시]
       |
       v
NotificationService.sendPushNotification()
```

---

## 프론트엔드 의존성

```
[App.tsx]
  ├── Navigation (React Navigation)
  │     ├── HomeScreen → usePredictionStore, usePurchaseStore
  │     ├── CalendarScreen → usePredictionStore
  │     ├── InventoryScreen → useItemStore, usePredictionStore
  │     └── SettingsScreen → useAuthStore
  │
  ├── Stores (Zustand)
  │     ├── useAuthStore → API: /auth/*
  │     ├── useItemStore → API: /items/*
  │     ├── usePurchaseStore → API: /purchases/*
  │     └── usePredictionStore → API: /predictions/*
  │
  └── Services
        ├── apiClient (axios) → Express 서버
        └── notificationService → Expo Notifications
```

---

## 외부 의존성

| 컴포넌트 | 외부 서비스 | 용도 |
|----------|-------------|------|
| NotificationService (백엔드) | Expo Push API | 푸시 알림 발송 |
| NotificationModule (프론트) | Expo Notifications | 알림 권한/수신 |
| 프론트엔드 전체 | Expo SDK | 앱 빌드/실행 |

---

## 통신 패턴

| 출발 | 도착 | 방식 | 설명 |
|------|------|------|------|
| React Native App | Express Server | REST API (HTTP) | 모든 데이터 요청 |
| Express Server | PostgreSQL | Prisma Client | 데이터 읽기/쓰기 |
| Express Server | Expo Push API | HTTP POST | 푸시 알림 발송 |
| Expo Push API | React Native App | Push Notification | 알림 수신 |
