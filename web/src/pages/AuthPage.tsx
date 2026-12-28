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
      background: 'var(--paper, var(--card))',
    }}>
      <div style={{
        width: '100%', maxWidth: 340,
        animation: 'slideUp 200ms ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 7, border: '1.5px solid var(--ink, var(--text))',
            background: 'transparent', color: 'var(--ink, var(--text))', fontWeight: 700, fontSize: 14, letterSpacing: -0.5,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>K</div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 600 }}>KCal</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{t('auth.subtitle')}</div>
          </div>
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
            <div style={{ fontSize: 13, color: 'var(--danger)', background: 'transparent', border: '1px solid var(--danger)', padding: '8px 12px', borderRadius: 8 }}>
              {error}
            </div>
          )}
          <Button type="submit" size="lg" disabled={mutation.isPending} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
            {mutation.isPending ? t('common.loading') : mode === 'login' ? t('auth.signIn') : t('auth.createAccount')}
          </Button>
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-sec)', fontSize: 13, fontWeight: 600,
                padding: 12, minHeight: 44, fontFamily: 'inherit',
              }}
            >
              {mode === 'login' ? t('auth.signUp') : t('auth.signIn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
