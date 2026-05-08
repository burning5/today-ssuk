# 비즈니스 로직 모델 - Backend

## 1. 인증 로직

### 회원가입 프로세스
1. 이메일 중복 검사
2. 비밀번호 bcrypt 해싱 (salt rounds: 10)
3. User 생성
4. NotificationSetting 기본값으로 함께 생성
5. JWT 토큰 발급 후 반환

### 로그인 프로세스
1. 이메일로 사용자 조회
2. bcrypt.compare로 비밀번호 검증
3. 실패 시 에러 반환
4. 성공 시 JWT 토큰 발급 (유효기간: 7일)

### JWT 토큰 구조
- payload: { userId, email }
- 유효기간: 7일
- 알고리즘: HS256

---

## 2. 품목 관리 로직

### 품목 추가
1. 품목명 필수 검증
2. 이모지 자동 매핑 (없으면 null)
3. purchaseUrl 형식 검증 (있는 경우)
4. Item 생성 후 반환

### 이모지 자동 매핑 규칙
| 키워드 | 이모지 |
|--------|--------|
| 휴지, 화장지 | 🧻 |
| 생수, 물 | 💧 |
| 샴푸 | 🧴 |
| 쌀, 밥 | 🍚 |
| 영양제, 비타민 | 💊 |
| 화장품, 스킨 | 💄 |
| 사료, 강아지 | 🐕 |
| 패드 | 🐾 |
| 세제, 빨래 | 🫧 |
| 치약, 칫솔 | 🪥 |

매핑 규칙: 품목명에 키워드가 포함되면 해당 이모지 자동 할당. 매칭 안 되면 📦 기본값.

### 품목 삭제
1. 품목 존재 및 소유권 확인
2. deleteRecords 옵션 확인:
   - true: 관련 PurchaseRecord 전부 삭제 후 Item 삭제
   - false: Item만 삭제 (PurchaseRecord는 orphan으로 남음 → 실제로는 CASCADE로 함께 삭제)
3. 삭제 완료

---

## 3. 구매 기록 로직

### 구매 완료 기록
1. itemId 유효성 및 소유권 확인
2. PurchaseRecord 생성 (purchasedAt = 현재 시각)
3. 기록 반환

### 구매한지 +N일 계산
```
daysSinceLastPurchase = 오늘 - 마지막 구매일 (일 단위)
```

### 구매 기록 삭제
1. 기록 존재 확인
2. 해당 기록의 Item이 요청 사용자 소유인지 확인
3. 삭제

---

## 4. AI 소비 주기 예측 로직 (핵심)

### 평균 소비 주기 계산
```
입력: 품목의 전체 구매 기록 (purchasedAt 정렬)
조건: 최소 2건의 구매 기록 필요

알고리즘:
1. 구매 기록을 날짜순 정렬
2. 연속된 구매 간 간격(일) 계산
   intervals = [record[i+1].purchasedAt - record[i].purchasedAt for i in 0..n-2]
3. 평균 = sum(intervals) / intervals.length
4. 소수점 첫째자리까지 반올림

반환: averageCycleDays (number) 또는 null (기록 부족)
```

### 부족 예상 시점 계산
```
입력: itemId
조건: 평균 소비 주기가 존재해야 함

알고리즘:
1. 마지막 구매일 조회
2. 평균 소비 주기 조회
3. expectedShortageDate = 마지막 구매일 + 평균 소비 주기(일)

반환: Date 또는 null
```

### 위험도 계산
```
입력: itemId
조건: 평균 소비 주기가 존재해야 함

알고리즘:
1. daysSince = 오늘 - 마지막 구매일
2. averageCycle = 평균 소비 주기
3. riskPercentage = (daysSince / averageCycle) * 100

위험도 등급:
- riskPercentage <= 50%: "safe" (충분)
- 50% < riskPercentage <= 80%: "caution" (주의)
- riskPercentage > 80%: "critical" (부족 임박)

반환: { riskLevel, riskPercentage }
```

### 구매 추천 생성
```
입력: userId
조건: 사용자의 모든 품목 순회

알고리즘:
1. 사용자의 모든 품목 조회
2. 각 품목에 대해:
   a. 평균 소비 주기 계산
   b. 부족 예상일 계산
   c. 위험도 계산
3. 추천 상태 결정:
   - 부족 예상일이 오늘 이전 또는 오늘: "today" (오늘 구매 추천)
   - 부족 예상일이 7일 이내: "this_week" (이번 주 구매 추천)
   - 그 외: "comfortable" (여유 있음)
4. 위험도 높은 순으로 정렬

반환: Recommendation[]
```

### 캘린더 이벤트 생성
```
입력: userId, month, year
조건: 해당 월의 이벤트만 반환

알고리즘:
1. 해당 월의 구매 완료 기록 조회 → type: "purchased"
2. 해당 월의 구매 추천일 계산 → type: "recommended"
3. 해당 월의 부족 예상일 계산 → type: "expected"
4. 날짜순 정렬

반환: CalendarEvent[]
```

---

## 5. 알림 로직

### 푸시 토큰 등록
1. Expo 푸시 토큰 형식 검증
2. NotificationSetting의 pushToken 업데이트

### 알림 발송 조건
- pushEnabled가 true
- nightMode가 true이면 22:00~08:00 사이 발송 안 함
- 부족 임박(critical) 품목 발생 시 알림
- 구매 추천(this_week → today 전환 시) 알림

### Expo Push API 호출
```
POST https://exp.host/--/api/v2/push/send
Body: {
  to: pushToken,
  title: "구매 추천",
  body: "생수가 곧 부족해질 것 같아요",
  data: { itemId }
}
```
