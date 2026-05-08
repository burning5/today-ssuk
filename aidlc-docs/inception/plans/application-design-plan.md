# 애플리케이션 설계 계획

## 설계 범위
AI 기반 생필품 구매 타이밍 예측 서비스의 컴포넌트 구조, 서비스 레이어, 의존성 관계를 설계합니다.

---

## 설계 단계

- [ ] 컴포넌트 식별 및 정의 (components.md)
- [ ] 컴포넌트 메서드 정의 (component-methods.md)
- [ ] 서비스 레이어 설계 (services.md)
- [ ] 컴포넌트 의존성 관계 정의 (component-dependency.md)
- [ ] 설계 완전성 및 일관성 검증

---

## 설계 결정 질문

아래 질문에 답변해 주세요. 각 질문의 [Answer]: 태그 뒤에 선택지 문자를 입력해 주세요.

### 질문 1: 백엔드 프레임워크
Node.js 백엔드 프레임워크로 어떤 것을 사용할까요?

A) Express.js (경량, 유연, 빠른 개발)
B) NestJS (구조화, 데코레이터 기반, TypeScript 친화)
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: a

### 질문 2: 프론트엔드-백엔드 통신 패턴
API 통신 패턴은 어떤 것을 사용할까요?

A) REST API (표준적, 간단)
B) GraphQL (유연한 데이터 쿼리, 오버페칭 방지)
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: a

### 질문 3: 푸시 알림 서비스
푸시 알림을 위해 어떤 서비스를 사용할까요?

A) Firebase Cloud Messaging (FCM) - 무료, 안정적
B) AWS SNS - AWS 생태계 통합
C) Expo Notifications - React Native Expo 사용 시 간편
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: c

### 질문 4: React Native 개발 방식
React Native 개발 방식은 어떤 것을 사용할까요?

A) Expo (관리형, 빠른 개발, 제한적 네이티브 접근)
B) React Native CLI (Bare workflow, 전체 네이티브 접근)
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: a

### 질문 5: 상태 관리
React Native 앱의 상태 관리 라이브러리는 어떤 것을 사용할까요?

A) React Context + useReducer (내장, 간단)
B) Zustand (경량, 직관적)
C) Redux Toolkit (표준적, 강력한 미들웨어)
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: b

### 질문 6: ORM/데이터베이스 접근
PostgreSQL 접근을 위해 어떤 ORM/라이브러리를 사용할까요?

A) Prisma (타입 안전, 마이그레이션 자동화)
B) TypeORM (데코레이터 기반, NestJS 친화)
C) Sequelize (성숙한 생태계, 유연)
X) 기타 (아래 [Answer]: 태그 뒤에 설명을 적어주세요)

[Answer]: a

