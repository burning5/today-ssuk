import React from 'react';
import useThemeStore from '../stores/useThemeStore';

const FREE_FEATURES = [
  { emoji: '🤖', text: 'AI 구매 예측', tag: '무료' },
  { emoji: '👫', text: '가족 공유 1명', tag: '무료' },
];

const PRO_BENEFITS = [
  { emoji: '♾️', text: '품목 무제한 등록' },
  { emoji: '👨‍👩‍👧‍👦', text: '가족 공유 최대 4명' },
  { emoji: '📊', text: '월간 구매 리포트 상세' },
  { emoji: '🏷️', text: '최저가 타이밍 알림' },
  { emoji: '🚫', text: '광고 없는 깔끔한 경험' },
];

export default function PremiumModal({ onClose }) {
  const dark = useThemeStore((s) => s.dark);
  const t = dark ? darkTheme : lightTheme;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={{ ...styles.modal, backgroundColor: t.bg }} onClick={(e) => e.stopPropagation()}>
        <div style={styles.topSection}>
          <div style={styles.proIcon}>👑</div>
          <h2 style={{ ...styles.title, color: t.text }}>Pro로 업그레이드</h2>
          <p style={{ ...styles.subtitle, color: t.muted }}>
            무료 플랜은 최대 5개 품목까지 등록할 수 있어요.
            <br />Pro로 업그레이드하고 모든 기능을 이용해 보세요!
          </p>
        </div>

        <div style={{ ...styles.freeSection, borderColor: t.benefitBg }}>
          <span style={styles.freeSectionLabel}>무료로 이용 가능</span>
          {FREE_FEATURES.map((b, i) => (
            <div key={i} style={styles.benefitRow}>
              <span style={styles.benefitEmoji}>{b.emoji}</span>
              <span style={{ ...styles.benefitText, color: t.text }}>{b.text}</span>
              <span style={styles.freeTag}>{b.tag}</span>
            </div>
          ))}
        </div>

        <div style={{ ...styles.benefitsList, backgroundColor: t.benefitBg }}>
          <span style={styles.proSectionLabel}>Pro 전용</span>
          {PRO_BENEFITS.map((b, i) => (
            <div key={i} style={styles.benefitRow}>
              <span style={styles.benefitEmoji}>{b.emoji}</span>
              <span style={{ ...styles.benefitText, color: t.text }}>{b.text}</span>
            </div>
          ))}
        </div>

        <div style={styles.priceSection}>
          <span style={{ ...styles.price, color: t.text }}>₩2,900</span>
          <span style={{ ...styles.pricePeriod, color: t.muted }}>/월</span>
        </div>

        <button style={styles.proBtn} onClick={onClose}>
          Pro 시작하기
        </button>
        <button style={{ ...styles.laterBtn, color: t.muted }} onClick={onClose}>
          나중에
        </button>
      </div>
    </div>
  );
}

const lightTheme = {
  bg: '#ffffff',
  text: '#191f28',
  muted: '#8b95a1',
  benefitBg: '#f7f8fa',
};

const darkTheme = {
  bg: '#1e2430',
  text: '#ffffff',
  muted: '#a0aab5',
  benefitBg: '#252d3a',
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  modal: {
    borderRadius: '24px',
    padding: '32px 24px',
    width: '90%',
    maxWidth: '380px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  topSection: {
    marginBottom: '24px',
  },
  proIcon: {
    fontSize: '48px',
    marginBottom: '12px',
  },
  title: {
    fontSize: '22px',
    fontWeight: '800',
    letterSpacing: '-0.5px',
    margin: '0 0 8px',
  },
  subtitle: {
    fontSize: '14px',
    lineHeight: '1.5',
    margin: 0,
  },
  freeSection: {
    borderRadius: '12px',
    padding: '14px 20px',
    marginBottom: '12px',
    textAlign: 'left',
    border: '1px dashed #00b894',
  },
  freeSectionLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#00b894',
    marginBottom: '8px',
    display: 'block',
  },
  freeTag: {
    fontSize: '10px',
    fontWeight: '700',
    color: '#00b894',
    backgroundColor: '#e6fcf5',
    borderRadius: '4px',
    padding: '2px 6px',
    marginLeft: 'auto',
  },
  proSectionLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#3182f6',
    marginBottom: '8px',
    display: 'block',
  },
  benefitsList: {
    borderRadius: '16px',
    padding: '16px 20px',
    marginBottom: '24px',
    textAlign: 'left',
  },
  benefitRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 0',
  },
  benefitEmoji: {
    fontSize: '20px',
    width: '28px',
    textAlign: 'center',
  },
  benefitText: {
    fontSize: '15px',
    fontWeight: '600',
  },
  priceSection: {
    marginBottom: '20px',
  },
  price: {
    fontSize: '32px',
    fontWeight: '800',
    letterSpacing: '-1px',
  },
  pricePeriod: {
    fontSize: '15px',
    fontWeight: '500',
  },
  proBtn: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#3182f6',
    color: '#fff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    marginBottom: '12px',
    boxShadow: '0 4px 16px rgba(49,130,246,0.35)',
  },
  laterBtn: {
    background: 'none',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: '8px',
  },
};
