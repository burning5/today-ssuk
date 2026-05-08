import React, { useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import useThemeStore from '../stores/useThemeStore';
import PremiumModal from '../components/PremiumModal';

export default function ReportScreen() {
  const dark = useThemeStore((s) => s.dark);
  const t = dark ? darkTheme : lightTheme;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const { data } = await apiClient.get('/reports/monthly');
      setReport(data);
    } catch (e) {
      console.error('Failed to fetch report', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingState}>
        <span style={{ fontSize: '32px' }}>📊</span>
        <p style={{ ...styles.loadingText, color: t.muted }}>리포트 불러오는 중...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div style={styles.loadingState}>
        <span style={{ fontSize: '32px' }}>📊</span>
        <p style={{ ...styles.loadingText, color: t.muted }}>리포트를 불러올 수 없습니다</p>
      </div>
    );
  }

  const maxDaily = Math.max(...report.dailyActivity.map((d) => d.count), 1);

  return (
    <div>
      <h2 style={{ ...styles.pageTitle, color: t.text }}>월간 리포트</h2>
      <p style={{ ...styles.pageSubtitle, color: t.muted }}>
        {report.year}년 {report.month}월 구매 현황
      </p>

      {/* Monthly Summary Card */}
      <div style={{ ...styles.summaryCard, backgroundColor: t.card }}>
        <div style={styles.summaryIcon}>🎯</div>
        <div style={styles.summaryContent}>
          <span style={{ ...styles.summaryTitle, color: t.text }}>이번 달 구매</span>
          <span style={{ ...styles.summaryValue, color: '#3182f6' }}>
            {report.totalPurchases}건 완료
          </span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div style={{ ...styles.sectionCard, backgroundColor: t.card }}>
        <h3 style={{ ...styles.sectionTitle, color: t.text }}>품목별 구매 현황</h3>
        {report.categoryBreakdown.length === 0 ? (
          <p style={{ ...styles.emptyText, color: t.muted }}>이번 달 구매 기록이 없어요</p>
        ) : (
          <div style={styles.categoryList}>
            {report.categoryBreakdown.map((cat) => (
              <div key={cat.itemId} style={styles.categoryRow}>
                <div style={styles.categoryLeft}>
                  <span style={styles.categoryEmoji}>{cat.emoji}</span>
                  <span style={{ ...styles.categoryName, color: t.text }}>{cat.itemName}</span>
                </div>
                <div style={styles.categoryRight}>
                  <div style={styles.categoryBarBg}>
                    <div
                      style={{
                        ...styles.categoryBar,
                        width: `${(cat.count / Math.max(...report.categoryBreakdown.map((c) => c.count), 1)) * 100}%`,
                      }}
                    />
                  </div>
                  <span style={{ ...styles.categoryCount, color: t.text }}>{cat.count}건</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daily Activity Bar Chart */}
      <div style={{ ...styles.sectionCard, backgroundColor: t.card }}>
        <h3 style={{ ...styles.sectionTitle, color: t.text }}>일별 구매 활동</h3>
        <div style={styles.chartContainer}>
          <div style={styles.barChart}>
            {report.dailyActivity.map((day) => (
              <div key={day.day} style={styles.barColumn}>
                <div style={styles.barWrapper}>
                  <div
                    style={{
                      ...styles.bar,
                      height: day.count > 0 ? `${(day.count / maxDaily) * 100}%` : '0%',
                      backgroundColor: day.count > 0 ? '#3182f6' : 'transparent',
                    }}
                  />
                </div>
                {day.day % 5 === 1 && (
                  <span style={{ ...styles.barLabel, color: t.muted }}>{day.day}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pro-only Analytics Section (blurred) */}
      <div style={{ ...styles.proSection, backgroundColor: t.card }}>
        <div style={styles.proOverlay}>
          <div style={styles.proBadge}>Pro 전용 기능</div>
          <p style={styles.proDesc}>상세 분석, 지출 추이, 절약 팁을 확인하세요</p>
          <button style={styles.proBtn} onClick={() => setShowPremiumModal(true)}>
            Pro 업그레이드
          </button>
        </div>
        <div style={styles.blurredContent}>
          <div style={{ ...styles.blurCard, backgroundColor: t.stat }}>
            <span style={styles.blurIcon}>💰</span>
            <span style={styles.blurText}>월간 지출 분석</span>
          </div>
          <div style={{ ...styles.blurCard, backgroundColor: t.stat }}>
            <span style={styles.blurIcon}>📈</span>
            <span style={styles.blurText}>구매 추이 그래프</span>
          </div>
          <div style={{ ...styles.blurCard, backgroundColor: t.stat }}>
            <span style={styles.blurIcon}>💡</span>
            <span style={styles.blurText}>스마트 절약 팁</span>
          </div>
          <div style={{ ...styles.blurCard, backgroundColor: t.stat }}>
            <span style={styles.blurIcon}>🏆</span>
            <span style={styles.blurText}>월간 구매 랭킹</span>
          </div>
        </div>
      </div>

      {showPremiumModal && <PremiumModal onClose={() => setShowPremiumModal(false)} />}
    </div>
  );
}

const lightTheme = {
  text: '#191f28',
  muted: '#8b95a1',
  card: '#ffffff',
  stat: '#f7f8fa',
};

const darkTheme = {
  text: '#ffffff',
  muted: '#a0aab5',
  card: '#1e2430',
  stat: '#252d3a',
};

const styles = {
  pageTitle: {
    fontSize: '22px',
    fontWeight: '800',
    letterSpacing: '-0.5px',
    margin: '0 0 4px',
  },
  pageSubtitle: {
    fontSize: '14px',
    margin: '0 0 24px',
  },
  loadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '50vh',
    gap: '12px',
  },
  loadingText: {
    fontSize: '14px',
  },
  summaryCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  summaryIcon: {
    fontSize: '40px',
  },
  summaryContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  summaryTitle: {
    fontSize: '14px',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '-0.5px',
  },
  sectionCard: {
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '800',
    margin: '0 0 16px',
    letterSpacing: '-0.3px',
  },
  emptyText: {
    fontSize: '14px',
    textAlign: 'center',
    padding: '20px 0',
  },
  categoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  categoryRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  categoryLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minWidth: '100px',
  },
  categoryEmoji: {
    fontSize: '22px',
  },
  categoryName: {
    fontSize: '14px',
    fontWeight: '600',
  },
  categoryRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
  },
  categoryBarBg: {
    flex: 1,
    height: '8px',
    backgroundColor: '#f2f4f6',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  categoryBar: {
    height: '100%',
    backgroundColor: '#3182f6',
    borderRadius: '4px',
    transition: 'width 0.4s ease',
  },
  categoryCount: {
    fontSize: '14px',
    fontWeight: '700',
    minWidth: '36px',
    textAlign: 'right',
  },
  chartContainer: {
    padding: '8px 0',
  },
  barChart: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '2px',
    height: '120px',
  },
  barColumn: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bar: {
    width: '80%',
    minWidth: '3px',
    borderRadius: '3px 3px 0 0',
    transition: 'height 0.3s ease',
  },
  barLabel: {
    fontSize: '9px',
    marginTop: '4px',
  },
  proSection: {
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    position: 'relative',
    overflow: 'hidden',
  },
  proOverlay: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 0',
  },
  proBadge: {
    display: 'inline-block',
    padding: '6px 14px',
    backgroundColor: '#3182f6',
    color: '#fff',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '700',
    marginBottom: '12px',
  },
  proDesc: {
    fontSize: '14px',
    color: '#4e5968',
    textAlign: 'center',
    margin: '0 0 16px',
  },
  proBtn: {
    padding: '12px 24px',
    backgroundColor: '#191f28',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  blurredContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    filter: 'blur(4px)',
    opacity: 0.5,
    pointerEvents: 'none',
    marginTop: '16px',
  },
  blurCard: {
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  blurIcon: {
    fontSize: '24px',
  },
  blurText: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#4e5968',
    textAlign: 'center',
  },
};
