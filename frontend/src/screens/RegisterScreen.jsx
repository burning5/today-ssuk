import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../stores/useAuthStore';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('이메일과 비밀번호를 입력해 주세요'); return; }
    if (password.length < 6) { setError('비밀번호는 최소 6자 이상이어야 합니다'); return; }
    if (password !== confirmPassword) { setError('비밀번호가 일치하지 않습니다'); return; }
    const result = await register(email, password);
    if (result.success) { navigate('/'); } else { setError(result.error); }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h1 style={styles.title}>회원가입</h1>
        <p style={styles.subtitle}>리스탁을 시작해 볼까요?</p>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.inputGroup}>
          <input data-testid="register-email-input" type="email" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} />
          <input data-testid="register-password-input" type="password" placeholder="비밀번호 (6자 이상)" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} />
          <input data-testid="register-confirm-password-input" type="password" placeholder="비밀번호 확인" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={styles.input} />
        </div>

        <button data-testid="register-submit-button" type="submit" style={styles.button} disabled={loading}>
          {loading ? '가입 중...' : '시작하기'}
        </button>

        <Link to="/login" style={styles.link}>
          이미 계정이 있으신가요? <span style={styles.linkBold}>로그인</span>
        </Link>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#fff', padding: '20px' },
  form: { width: '100%', maxWidth: '360px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#191f28', letterSpacing: '-0.5px', marginBottom: '4px' },
  subtitle: { fontSize: '15px', color: '#8b95a1', marginBottom: '36px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' },
  input: { width: '100%', padding: '16px 18px', border: 'none', borderRadius: '14px', fontSize: '16px', backgroundColor: '#f2f4f6', outline: 'none', color: '#191f28' },
  button: { width: '100%', padding: '16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' },
  link: { display: 'block', textAlign: 'center', color: '#8b95a1', marginTop: '20px', textDecoration: 'none', fontSize: '14px' },
  linkBold: { color: '#3182f6', fontWeight: '600' },
  error: { backgroundColor: '#fff0f0', color: '#e53935', padding: '14px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '14px', fontWeight: '500' },
};
