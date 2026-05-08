# 도메인 엔티티 - Backend

## User (사용자)

| 필드 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PK, auto-generated | 고유 식별자 |
| email | String | unique, not null | 이메일 (로그인 ID) |
| passwordHash | String | not null | bcrypt 해시 비밀번호 |
| createdAt | DateTime | not null, default now | 가입 시각 |

---

## Item (품목)

| 필드 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PK, auto-generated | 고유 식별자 |
| userId | UUID | FK → User, not null | 소유 사용자 |
| name | String | not null, max 50자 | 품목명 |
| emoji | String | nullable, max 10자 | 이모지 (자동 매핑 또는 직접 입력) |
| purchaseUrl | String | nullable, max 500자 | 구매 URL |
| createdAt | DateTime | not null, default now | 생성 시각 |

**관계**: User 1:N Item (사용자당 여러 품목)

---

## PurchaseRecord (구매 기록)

| 필드 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PK, auto-generated | 고유 식별자 |
| itemId | UUID | FK → Item, not null | 대상 품목 |
| purchasedAt | DateTime | not null, default now | 구매 일시 |
| createdAt | DateTime | not null, default now | 기록 생성 시각 |

**관계**: Item 1:N PurchaseRecord (품목당 여러 구매 기록)

---

## NotificationSetting (알림 설정)

| 필드 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PK, auto-generated | 고유 식별자 |
| userId | UUID | FK → User, unique, not null | 사용자 (1:1) |
| pushEnabled | Boolean | not null, default true | 푸시 알림 활성화 |
| nightMode | Boolean | not null, default true | 야간 알림 제한 (22시~8시) |
| pushToken | String | nullable | Expo 푸시 토큰 |
| createdAt | DateTime | not null, default now | 생성 시각 |

**관계**: User 1:1 NotificationSetting

---

## 엔티티 관계 다이어그램

```
+--------+       +--------+       +----------------+
|  User  | 1---N |  Item  | 1---N | PurchaseRecord |
+--------+       +--------+       +----------------+
    |
    | 1---1
    v
+----------------------+
| NotificationSetting  |
+----------------------+
```
