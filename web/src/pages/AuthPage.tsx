import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { login, register } from '../api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function AuthPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => mode === 'login' ? login(email, password) : register(email, password),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/');
    },
    onError: (err: any) => {
      setError(err.response?.data?.error || err.response?.data?.details || t('auth.error'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    mutation.mutate();
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{
        background: 'var(--card)', borderRadius: 16, padding: '40px 36px',
        border: '1px solid var(--border)',
        width: '100%', maxWidth: 400,
        animation: 'slideUp 200ms ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, background: 'var(--brand)',
            color: '#fff', fontWeight: 700, fontSize: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>K</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>KCal</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{t('auth.subtitle')}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); }} style={{
              flex: 1, padding: '8px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: mode === m ? 'var(--brand-light)' : 'transparent',
              color: mode === m ? 'var(--brand)' : 'var(--text-sec)',
              fontWeight: mode === m ? 700 : 500, fontSize: 14,
            }}>
              {m === 'login' ? t('auth.signIn') : t('auth.signUp')}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoFocus
          />
          <Input
            label={t('auth.password')}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder={mode === 'register' ? t('auth.passwordHint') : t('auth.yourPassword')}
            required
            minLength={mode === 'register' ? 6 : 1}
          />
          {error && (
            <div style={{ fontSize: 13, color: 'var(--danger)', background: '#fef2f2', padding: '8px 12px', borderRadius: 8 }}>
              {error}
            </div>
          )}
          <Button type="submit" size="lg" disabled={mutation.isPending} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
            {mutation.isPending ? t('common.loading') : mode === 'login' ? t('auth.signIn') : t('auth.createAccount')}
          </Button>
        </form>
      </div>
    </div>
  );
}
