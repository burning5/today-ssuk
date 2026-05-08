import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import useThemeStore from '../stores/useThemeStore';

export default function Layout() {
  const nickname = '하루';
  const dark = useThemeStore((s) => s.dark);

  const s = dark ? darkStyles : lightStyles;

  return (
    <div style={{ ...baseStyles.wrapper, backgroundColor: s.wrapperBg }}>
      <header style={{ ...baseStyles.header, backgroundColor: s.headerBg, borderBottom: s.headerBorder }}>
        <div style={baseStyles.headerLeft}>
          <span style={baseStyles.logoEmoji}>🧺</span>
          <span style={{ ...baseStyles.logo, color: s.textPrimary }}>오늘의쓱</span>
          <span style={baseStyles.logoBeta}>beta</span>
        </div>
        <div style={baseStyles.headerRight}>
          <div style={{ ...baseStyles.greeting, backgroundColor: s.greetingBg }}>
            <span style={baseStyles.greetingWave}>👋</span>
            <span style={{ ...baseStyles.greetingText, color: s.textSecondary }}>{nickname}님, 좋은 하루!</span>
          </div>
          <div style={baseStyles.avatar}>{nickname[0]}</div>
        </div>
      </header>

      <main style={baseStyles.main}>
        <Outlet />
      </main>

      <nav style={{ ...baseStyles.nav, backgroundColor: s.navBg, border: s.navBorder }}>
        <NavLink to="/" end style={({ isActive }) => ({ ...baseStyles.navItem, color: isActive ? s.textPrimary : '#8b95a1', backgroundColor: isActive ? s.navActiveBg : 'transparent' })}>
          <span style={baseStyles.navIcon}>🏠</span>
          <span style={baseStyles.navLabel}>홈</span>
        </NavLink>
        <NavLink to="/calendar" style={({ isActive }) => ({ ...baseStyles.navItem, color: isActive ? s.textPrimary : '#8b95a1', backgroundColor: isActive ? s.navActiveBg : 'transparent' })}>
          <span style={baseStyles.navIcon}>📅</span>
          <span style={baseStyles.navLabel}>캘린더</span>
        </NavLink>
        <NavLink to="/inventory" style={({ isActive }) => ({ ...baseStyles.navItem, color: isActive ? s.textPrimary : '#8b95a1', backgroundColor: isActive ? s.navActiveBg : 'transparent' })}>
          <span style={baseStyles.navIcon}>📦</span>
          <span style={baseStyles.navLabel}>재고</span>
        </NavLink>
        <NavLink to="/report" style={({ isActive }) => ({ ...baseStyles.navItem, color: isActive ? s.textPrimary : '#8b95a1', backgroundColor: isActive ? s.navActiveBg : 'transparent' })}>
          <span style={baseStyles.navIcon}>📊</span>
          <span style={baseStyles.navLabel}>리포트</span>
        </NavLink>
        <NavLink to="/settings" style={({ isActive }) => ({ ...baseStyles.navItem, color: isActive ? s.textPrimary : '#8b95a1', backgroundColor: isActive ? s.navActiveBg : 'transparent' })}>
          <span style={baseStyles.navIcon}>⚙️</span>
          <span style={baseStyles.navLabel}>설정</span>
        </NavLink>
      </nav>
    </div>
  );
}

const lightStyles = {
  wrapperBg: '#f7f8fa',
  headerBg: '#fff',
  headerBorder: '1px solid #f0f0f0',
  textPrimary: '#191f28',
  textSecondary: '#4e5968',
  greetingBg: '#f2f4f6',
  navBg: 'rgba(255,255,255,0.65)',
  navBorder: '1px solid rgba(255,255,255,0.5)',
  navActiveBg: 'rgba(49,130,246,0.1)',
};

const darkStyles = {
  wrapperBg: '#131920',
  headerBg: '#1e2430',
  headerBorder: '1px solid #2d3748',
  textPrimary: '#ffffff',
  textSecondary: '#c9d1d9',
  greetingBg: '#2d3748',
  navBg: 'rgba(30,36,48,0.9)',
  navBorder: '1px solid rgba(45,55,72,0.8)',
  navActiveBg: 'rgba(49,130,246,0.25)',
};

const baseStyles = {
  wrapper: { display: 'flex', flexDirection: 'column', minHeight: '100vh', maxWidth: '980px', margin: '0 auto', boxShadow: '0 0 40px rgba(0,0,0,0.04)', transition: 'background-color 0.3s' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 32px', position: 'sticky', top: 0, zIndex: 99, transition: 'background-color 0.3s' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
  logoEmoji: { fontSize: '24px' },
  logo: { fontSize: '19px', fontWeight: '800', letterSpacing: '-0.5px' },
  logoBeta: { fontSize: '10px', fontWeight: '700', color: '#fff', backgroundColor: '#3182f6', borderRadius: '6px', padding: '2px 6px', marginLeft: '2px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  greeting: { display: 'flex', alignItems: 'center', gap: '4px', borderRadius: '20px', padding: '6px 14px' },
  greetingWave: { fontSize: '16px' },
  greetingText: { fontSize: '13px', fontWeight: '600' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #3182f6, #6dd5ed)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', boxShadow: '0 2px 8px rgba(49,130,246,0.3)' },
  main: { flex: 1, padding: '24px 32px 100px' },
  nav: { position: 'fixed', bottom: '12px', left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 32px)', maxWidth: '440px', display: 'flex', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', borderRadius: '22px', padding: '8px 6px', zIndex: 100, boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)' },
  navItem: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', padding: '8px 0', transition: 'all 0.25s ease', borderRadius: '16px' },
  navIcon: { fontSize: '22px', marginBottom: '3px' },
  navLabel: { fontSize: '10px', fontWeight: '700', letterSpacing: '-0.3px' },
};
