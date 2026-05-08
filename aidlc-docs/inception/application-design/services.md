# 서비스 레이어 설계

## 서비스 아키텍처 개요

```
[React Native App (Expo)]
        |
        | REST API (HTTP/JSON)
        v
[Express.js Server]
    |-- AuthController → AuthService
    |-- ItemController → ItemService
    |-- PurchaseController → PurchaseService
    |-- PredictionController → PredictionService
    |-- NotificationController → NotificationService
        |
        v
[Prisma ORM]
        |
        v
[PostgreSQL]
```

---

## 서비스 정의

### 1. AuthService
- **역할**: 사용자 인증 및 세션 관리
- **의존성**: Prisma (User 모델), bcrypt, jsonwebtoken
- **오케스트레이션**: 독립적 (다른 서비스에 의존하지 않음)

### 2. ItemService
- **역할**: 품목 생명주기 관리
- **의존성**: Prisma (Item 모델), PurchaseService (삭제 시 연관 데이터 처리)
- **오케스트레이션**: 품목 삭제 시 PurchaseService와 조율 (관련 기록 삭제 여부)

### 3. PurchaseService
- **역할**: 구매 기록 관리 및 기간 계산
- **의존성**: Prisma (PurchaseRecord 모델)
- **오케스트레이션**: 독립적 (데이터 제공 역할)

### 4. PredictionService (핵심 서비스)
- **역할**: AI 예측 로직 - 소비 주기, 부족 예상, 구매 추천, 위험도
- **의존성**: PurchaseService (구매 데이터 조회), ItemService (품목 정보)
- **오케스트레이션**:
  - PurchaseService에서 구매 이력 데이터 수집
  - 평균 소비 주기 계산
  - 부족 예상일 산출
  - 위험도 결정
  - 구매 추천 목록 생성

### 5. NotificationService
- **역할**: 푸시 알림 발송 및 설정 관리
- **의존성**: Prisma (NotificationSetting 모델), Expo Push API, PredictionService
- **오케스트레이션**:
  - PredictionService에서 부족 임박 품목 확인
  - 사용자 알림 설정 확인
  - Expo Push API로 알림 발송

---

## API 엔드포인트 설계

### 인증

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | /api/auth/register | 회원가입 |
| POST | /api/auth/login | 로그인 |
| POST | /api/auth/refresh | 토큰 갱신 |

### 품목

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/items | 품목 목록 조회 |
| POST | /api/items | 품목 추가 |
| PUT | /api/items/:id | 품목 수정 |
| DELETE | /api/items/:id | 품목 삭제 |

### 구매 기록

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/purchases/:itemId | 품목별 구매 이력 |
| POST | /api/purchases | 구매 완료 기록 |
| DELETE | /api/purchases/:id | 구매 기록 삭제 |

### 예측

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/predictions/recommendations | 구매 추천 목록 |
| GET | /api/predictions/inventory | 재고 현황 |
| GET | /api/predictions/calendar?month=&year= | 캘린더 이벤트 |

### 알림

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | /api/notifications/token | 푸시 토큰 등록 |
| GET | /api/notifications/settings | 알림 설정 조회 |
| PUT | /api/notifications/settings | 알림 설정 수정 |

---

## 미들웨어

| 미들웨어 | 역할 |
|----------|------|
| authMiddleware | JWT 토큰 검증, 인증된 요청만 허용 |
| errorHandler | 전역 에러 처리, 일관된 에러 응답 |
| requestLogger | 요청 로깅 (개발 환경) |
