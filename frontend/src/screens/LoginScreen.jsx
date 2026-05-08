import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../stores/useAuthStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해 주세요');
      return;
    }
    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.logoSection}>
          <div style={styles.logoIcon}>📦</div>
          <h1 style={styles.title}>리스탁</h1>
          <p style={styles.subtitle}>떨어지기 전에 알려드려요</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.inputGroup}>
          <input
            data-testid="login-email-input"
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
          <input
            data-testid="login-password-input"
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />
        </div>

        <button data-testid="login-submit-button" type="submit" style={styles.button} disabled={loading}>
          {loading ? '로그인 중...' : '로그인'}
        </button>

        <Link to="/register" style={styles.link}>
          계정이 없으신가요? <span style={styles.linkBold}>회원가입</span>
        </Link>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#fff', padding: '20px' },
  form: { width: '100%', maxWidth: '360px' },
  logoSection: { textAlign: 'center', marginBottom: '48px' },
  logoIcon: { fontSize: '48px', marginBottom: '12px' },
  title: { fontSize: '28px', fontWeight: '800', color: '#191f28', letterSpacing: '-1px' },
  subtitle: { fontSize: '15px', color: '#8b95a1', marginTop: '6px', fontWeight: '400' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' },
  input: { width: '100%', padding: '16px 18px', border: 'none', borderRadius: '14px', fontSize: '16px', backgroundColor: '#f2f4f6', outline: 'none', color: '#191f28' },
  button: { width: '100%', padding: '16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' },
  link: { display: 'block', textAlign: 'center', color: '#8b95a1', marginTop: '20px', textDecoration: 'none', fontSize: '14px' },
  linkBold: { color: '#3182f6', fontWeight: '600' },
  error: { backgroundColor: '#fff0f0', color: '#e53935', padding: '14px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '14px', fontWeight: '500' },
};
