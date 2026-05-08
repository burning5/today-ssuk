# 유닛 정의

## 개요

시스템을 2개의 유닛으로 분리하여 동시 개발합니다.
모노레포 구조: 하나의 저장소에 `backend/`와 `frontend/` 폴더로 구성합니다.

---

## 유닛 1: Backend (백엔드)

### 정의
- **이름**: backend
- **경로**: `/backend`
- **기술 스택**: Express.js + Prisma + PostgreSQL
- **역할**: REST API 서버, 비즈니스 로직, 데이터 관리

### 책임
- 사용자 인증 (회원가입, 로그인, JWT)
- 품목 CRUD API
- 구매 기록 관리 API
- AI 소비 주기 예측 로직
- 구매 추천 알고리즘
- 재고 위험도 계산
- 캘린더 이벤트 생성
- 푸시 알림 발송 (Expo Push API)
- 데이터베이스 스키마 및 마이그레이션

### 디렉토리 구조
```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── itemController.js
│   │   ├── purchaseController.js
│   │   ├── predictionController.js
│   │   └── notificationController.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── itemService.js
│   │   ├── purchaseService.js
│   │   ├── predictionService.js
│   │   └── notificationService.js
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   └── index.js
│   └── app.js
├── prisma/
│   └── schema.prisma
├── tests/
├── package.json
└── .env.example
```

---

## 유닛 2: Frontend (프론트엔드)

### 정의
- **이름**: frontend
- **경로**: `/frontend`
- **기술 스택**: React Native (Expo) + Zustand
- **역할**: 모바일 앱 UI, 사용자 상호작용, 상태 관리

### 책임
- 로그인/회원가입 화면
- 홈 화면 (구매 추천, 위험도, 구매 완료)
- 캘린더 화면 (월간 구매 일정)
- 재고 화면 (품목 관리, 재고 현황)
- 설정 화면 (알림 설정)
- API 통신 (axios)
- 상태 관리 (Zustand)
- 푸시 알림 수신 (Expo Notifications)

### 디렉토리 구조
```
frontend/
├── src/
│   ├── screens/
│   │   ├── HomeScreen.jsx
│   │   ├── CalendarScreen.jsx
│   │   ├── InventoryScreen.jsx
│   │   ├── SettingsScreen.jsx
│   │   ├── LoginScreen.jsx
│   │   └── RegisterScreen.jsx
│   ├── components/
│   │   ├── ItemCard.jsx
│   │   ├── PurchaseButton.jsx
│   │   ├── RiskBadge.jsx
│   │   └── CalendarDay.jsx
│   ├── stores/
│   │   ├── useAuthStore.js
│   │   ├── useItemStore.js
│   │   ├── usePurchaseStore.js
│   │   └── usePredictionStore.js
│   ├── services/
│   │   ├── apiClient.js
│   │   └── notificationService.js
│   └── navigation/
│       └── AppNavigator.jsx
├── app.json
├── App.jsx
└── package.json
```

---

## 코드 저장소 구조 (모노레포)

```
table-order/                    (워크스페이스 루트)
├── backend/                    (유닛 1)
├── frontend/                   (유닛 2)
├── requirements/               (요구사항)
├── aidlc-docs/                 (문서)
└── README.md
```

---

## 개발 전략

- **동시 개발**: 백엔드와 프론트엔드를 병렬로 진행
- **프론트엔드 독립 개발**: 초기에 목업 데이터로 UI 개발 가능
- **API 연동**: 백엔드 API 준비 시 프론트엔드에서 연동
- **통합 테스트**: 양쪽 유닛 완성 후 통합 검증
