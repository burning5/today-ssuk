const {
  calculateAverageCycle,
  getExpectedShortageDate,
  getRiskLevel,
  getRecommendationStatus,
} = require('../src/services/predictionService');

describe('PredictionService', () => {
  describe('calculateAverageCycle', () => {
    it('구매 기록이 2건 미만이면 null 반환', () => {
      expect(calculateAverageCycle([])).toBeNull();
      expect(calculateAverageCycle([{ purchasedAt: new Date('2026-04-01') }])).toBeNull();
    });

    it('2건의 구매 기록으로 주기 계산', () => {
      const records = [
        { purchasedAt: new Date('2026-04-01') },
        { purchasedAt: new Date('2026-04-28') },
      ];
      expect(calculateAverageCycle(records)).toBe(27);
    });

    it('3건의 구매 기록으로 평균 주기 계산', () => {
      const records = [
        { purchasedAt: new Date('2026-04-01') },
        { purchasedAt: new Date('2026-04-28') },
        { purchasedAt: new Date('2026-05-24') },
      ];
      // (27 + 26) / 2 = 26.5
      expect(calculateAverageCycle(records)).toBe(26.5);
    });

    it('균등 간격 구매 기록', () => {
      const records = [
        { purchasedAt: new Date('2026-01-01') },
        { purchasedAt: new Date('2026-01-31') },
        { purchasedAt: new Date('2026-03-02') },
      ];
      // (30 + 30) / 2 = 30
      expect(calculateAverageCycle(records)).toBe(30);
    });
  });

  describe('getExpectedShortageDate', () => {
    it('마지막 구매일 또는 주기가 없으면 null 반환', () => {
      expect(getExpectedShortageDate(null, 30)).toBeNull();
      expect(getExpectedShortageDate(new Date(), null)).toBeNull();
    });

    it('부족 예상일 계산', () => {
      const lastPurchase = new Date('2026-05-01');
      const result = getExpectedShortageDate(lastPurchase, 30);
      expect(result.toISOString().split('T')[0]).toBe('2026-05-31');
    });
  });

  describe('getRiskLevel', () => {
    it('주기가 없으면 safe 반환', () => {
      const result = getRiskLevel(10, null);
      expect(result.riskLevel).toBe('safe');
      expect(result.riskPercentage).toBe(0);
    });

    it('50% 이하는 safe', () => {
      const result = getRiskLevel(10, 30);
      expect(result.riskLevel).toBe('safe');
      expect(result.riskPercentage).toBe(33);
    });

    it('51~80%는 caution', () => {
      const result = getRiskLevel(20, 30);
      expect(result.riskLevel).toBe('caution');
      expect(result.riskPercentage).toBe(67);
    });

    it('80% 초과는 critical', () => {
      const result = getRiskLevel(28, 30);
      expect(result.riskLevel).toBe('critical');
      expect(result.riskPercentage).toBe(93);
    });
  });

  describe('getRecommendationStatus', () => {
    it('부족 예상일이 없으면 comfortable', () => {
      expect(getRecommendationStatus(null)).toBe('comfortable');
    });

    it('부족 예상일이 오늘 이전이면 today', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(getRecommendationStatus(yesterday)).toBe('today');
    });

    it('부족 예상일이 오늘이면 today', () => {
      const today = new Date();
      expect(getRecommendationStatus(today)).toBe('today');
    });

    it('부족 예상일이 7일 이내면 this_week', () => {
      const fiveDaysLater = new Date();
      fiveDaysLater.setDate(fiveDaysLater.getDate() + 5);
      expect(getRecommendationStatus(fiveDaysLater)).toBe('this_week');
    });

    it('부족 예상일이 7일 초과면 comfortable', () => {
      const tenDaysLater = new Date();
      tenDaysLater.setDate(tenDaysLater.getDate() + 10);
      expect(getRecommendationStatus(tenDaysLater)).toBe('comfortable');
    });
  });
});
