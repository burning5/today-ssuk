import React, { useEffect, useState } from 'react';
import useAuthStore from '../stores/useAuthStore';
import useThemeStore from '../stores/useThemeStore';
import apiClient from '../services/apiClient';

export default function SettingsScreen() {
  const { logout } = useAuthStore();
  const { dark, toggle: toggleDark } = useThemeStore();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [nightMode, setNightMode] = useState(true);

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const { data } = await apiClient.get('/notifications/settings');
      if (data) { setPushEnabled(data.pushEnabled); setNightMode(data.nightMode); }
    } catch (error) {}
  };

  const updateSetting = async (key, value) => {
    try { await apiClient.put('/notifications/settings', { [key]: value }); }
    catch (error) { alert('설정 저장 실패'); }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>설정</h2>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>화면</div>
        <div style={styles.row}>
          <div>
            <div style={styles.rowTitle}>다크 모드 🌙</div>
            <div style={styles.rowDesc}>눈이 편한 어두운 화면</div>
          </div>
          <label style={styles.switch}>
            <input type="checkbox" checked={dark} onChange={toggleDark} style={styles.switchInput} />
            <span style={{ ...styles.switchTrack, backgroundColor: dark ? '#3182f6' : '#d1d6db' }}>
              <span style={{ ...styles.switchThumb, transform: dark ? 'translateX(18px)' : 'translateX(2px)' }} />
            </span>
          </label>
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>알림</div>
        <div style={styles.row}>
          <div>
            <div style={styles.rowTitle}>푸시 알림</div>
            <div style={styles.rowDesc}>부족 임박, 구매 추천 알림</div>
          </div>
          <label style={styles.switch}>
            <input type="checkbox" checked={pushEnabled} onChange={(e) => { setPushEnabled(e.target.checked); updateSetting('pushEnabled', e.target.checked); }} style={styles.switchInput} />
            <span style={{ ...styles.switchTrack, backgroundColor: pushEnabled ? '#3182f6' : '#d1d6db' }}>
              <span style={{ ...styles.switchThumb, transform: pushEnabled ? 'translateX(18px)' : 'translateX(2px)' }} />
            </span>
          </label>
        </div>
        <div style={styles.row}>
          <div>
            <div style={styles.rowTitle}>야간 알림 제한</div>
            <div style={styles.rowDesc}>22:00 ~ 08:00 알림 차단</div>
          </div>
          <label style={styles.switch}>
            <input type="checkbox" checked={nightMode} onChange={(e) => { setNightMode(e.target.checked); updateSetting('nightMode', e.target.checked); }} style={styles.switchInput} />
            <span style={{ ...styles.switchTrack, backgroundColor: nightMode ? '#3182f6' : '#d1d6db' }}>
              <span style={{ ...styles.switchThumb, transform: nightMode ? 'translateX(18px)' : 'translateX(2px)' }} />
            </span>
          </label>
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>계정</div>
        <button style={styles.logoutBtn} onClick={() => { if (window.confirm('로그아웃 하시겠습니까?')) logout(); }}>
          로그아웃
        </button>
      </div>
    </div>
  );
}

const styles = {
  pageTitle: { fontSize: '22px', fontWeight: '800', color: '#191f28', marginBottom: '24px', letterSpacing: '-0.5px' },
  section: { backgroundColor: '#fff', borderRadius: '16px', padding: '4px 20px', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  sectionLabel: { fontSize: '13px', color: '#8b95a1', fontWeight: '600', padding: '16px 0 8px' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderTop: '1px solid #f2f4f6' },
  rowTitle: { fontSize: '15px', fontWeight: '600', color: '#191f28' },
  rowDesc: { fontSize: '13px', color: '#8b95a1', marginTop: '2px' },
  switch: { position: 'relative', cursor: 'pointer' },
  switchInput: { display: 'none' },
  switchTrack: { display: 'block', width: '44px', height: '26px', borderRadius: '13px', transition: 'background 0.2s', position: 'relative' },
  switchThumb: { display: 'block', width: '22px', height: '22px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '2px', transition: 'transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' },
  logoutBtn: { width: '100%', padding: '16px 0', background: 'none', border: 'none', color: '#e53935', fontSize: '15px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' },
};
