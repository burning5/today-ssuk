# 컴포넌트 정의

## 1. 프론트엔드 컴포넌트 (React Native / Expo)

### 1.1 AuthModule
- **목적**: 사용자 인증 (회원가입, 로그인, 로그아웃)
- **책임**:
  - 로그인/회원가입 화면 제공
  - JWT 토큰 저장 및 관리
  - 인증 상태 유지

### 1.2 HomeModule
- **목적**: 홈 화면 - 오늘 필요한 구매 정보 우선 제공
- **책임**:
  - AI 구매 추천 목록 표시
  - 부족 위험도 표시
  - 구매 완료 버튼 제공

### 1.3 CalendarModule
- **목적**: 구매 일정을 캘린더 형태로 표시
- **책임**:
  - 월간 캘린더 렌더링
  - 구매 완료/추천/예정 이벤트 표시
  - 날짜별 상세 이벤트 목록

### 1.4 InventoryModule
- **목적**: 재고 현황 관리 및 품목 관리
- **책임**:
  - 품목 목록 CRUD
  - 재고 현황 (남은 기간, 위험도) 표시
  - 구매 URL 관리

### 1.5 SettingsModule
- **목적**: 알림 및 사용자 설정
- **책임**:
  - 푸시 알림 ON/OFF
  - 야간 알림 제한 설정
  - 로그아웃

### 1.6 NotificationModule
- **목적**: Expo Notifications 연동
- **책임**:
  - 푸시 알림 권한 요청
  - 푸시 토큰 서버 등록
  - 로컬/리모트 알림 수신 처리

---

## 2. 백엔드 컴포넌트 (Express.js)

### 2.1 AuthController
- **목적**: 인증 관련 API 엔드포인트
- **책임**:
  - 회원가입 (POST /auth/register)
  - 로그인 (POST /auth/login)
  - 토큰 갱신 (POST /auth/refresh)

### 2.2 ItemController
- **목적**: 품목 관리 API 엔드포인트
- **책임**:
  - 품목 CRUD (GET/POST/PUT/DELETE /items)
  - 품목별 구매 URL 관리

### 2.3 PurchaseController
- **목적**: 구매 기록 관리 API 엔드포인트
- **책임**:
  - 구매 완료 기록 (POST /purchases)
  - 구매 이력 조회 (GET /purchases)
  - 구매 기록 삭제 (DELETE /purchases/:id)

### 2.4 PredictionController
- **목적**: AI 예측 관련 API 엔드포인트
- **책임**:
  - 소비 주기 조회 (GET /predictions/cycle)
  - 구매 추천 목록 조회 (GET /predictions/recommendations)
  - 재고 현황 조회 (GET /predictions/inventory)
  - 캘린더 이벤트 조회 (GET /predictions/calendar)

### 2.5 NotificationController
- **목적**: 알림 관련 API 엔드포인트
- **책임**:
  - 푸시 토큰 등록 (POST /notifications/token)
  - 알림 설정 조회/수정 (GET/PUT /notifications/settings)

---

## 3. 백엔드 서비스 레이어

### 3.1 AuthService
- **목적**: 인증 비즈니스 로직
- **책임**: 비밀번호 해싱, JWT 생성/검증, 사용자 생성

### 3.2 ItemService
- **목적**: 품목 비즈니스 로직
- **책임**: 품목 CRUD, 이모지 매핑, URL 관리

### 3.3 PurchaseService
- **목적**: 구매 기록 비즈니스 로직
- **책임**: 구매 기록 저장/조회/삭제, 구매 간격 계산

### 3.4 PredictionService
- **목적**: AI 예측 비즈니스 로직 (핵심)
- **책임**: 평균 소비 주기 계산, 부족 예상일 계산, 구매 추천 생성, 위험도 산출

### 3.5 NotificationService
- **목적**: 알림 비즈니스 로직
- **책임**: 푸시 토큰 관리, 알림 발송, 알림 스케줄링

---

## 4. 데이터베이스 레이어 (Prisma)

### 4.1 Prisma Schema
- **목적**: 데이터 모델 정의 및 마이그레이션
- **책임**: User, Item, PurchaseRecord, NotificationSetting 모델 관리
