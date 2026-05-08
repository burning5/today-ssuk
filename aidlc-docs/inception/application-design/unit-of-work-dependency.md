# 유닛 의존성 매트릭스

## 의존성 관계

| 유닛 | Backend | Frontend |
|------|:-------:|:--------:|
| Backend | - | |
| Frontend | ● | - |

- ● 강한 의존 (API 호출)

---

## 상세 의존성

### Frontend → Backend

| 프론트엔드 스토어 | 백엔드 API | 의존 유형 |
|-------------------|-----------|-----------|
| useAuthStore | /api/auth/* | 인증 (필수) |
| useItemStore | /api/items/* | 데이터 CRUD |
| usePurchaseStore | /api/purchases/* | 데이터 CRUD |
| usePredictionStore | /api/predictions/* | 읽기 전용 |

### Backend → 외부

| 백엔드 서비스 | 외부 의존성 | 의존 유형 |
|--------------|------------|-----------|
| NotificationService | Expo Push API | 알림 발송 |
| Prisma | PostgreSQL | 데이터 저장 |

---

## 개발 순서 제약

```
[PostgreSQL 설정] ─────────┐
                           v
[Backend 개발] ──────> [통합 테스트]
                           ^
[Frontend 개발] ───────────┘
(목업 데이터로 독립 개발 가능)
```

- Backend와 Frontend는 **병렬 개발 가능**
- Frontend는 초기에 목업 데이터로 독립 개발
- 통합 테스트는 양쪽 유닛 완성 후 수행
- PostgreSQL은 Backend 시작 시 설정 필요

---

## 인터페이스 계약

Frontend와 Backend 간의 API 계약은 `aidlc-docs/inception/application-design/services.md`에 정의된 REST API 엔드포인트를 따릅니다.

요청/응답 형식: JSON
인증: Authorization: Bearer <JWT> 헤더
