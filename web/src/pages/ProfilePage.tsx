import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProfile, updateProfile, exportCsv, importCsv } from '../api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { fmt } from '../utils/format';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import type { ThemeMode } from '../store/theme';
import type { ImportResult } from '../types';
import { IconDownload, IconUpload, IconCheck, IconUser } from '../components/ui/Icons';

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { clearAuth, user } = useAuth();
  const { mode: themeMode, setTheme } = useTheme();
  const qc = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const [form, setForm] = useState({
    calorieLimit: '',
    leanBodyMass: '',
    proteinPerKg: '',
    fatPerKg: '',
    carbsPerKg: '',
  });
  const [language, setLanguage] = useState(i18n.language);
  const [exportFrom, setExportFrom] = useState('');
  const [exportTo, setExportTo] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        calorieLimit: profile.calorieLimit != null ? String(profile.calorieLimit) : '',
        leanBodyMass: profile.leanBodyMass != null ? String(profile.leanBodyMass) : '',
        proteinPerKg: profile.proteinPerKg != null ? String(profile.proteinPerKg) : '',
        fatPerKg: profile.fatPerKg != null ? String(profile.fatPerKg) : '',
        carbsPerKg: profile.carbsPerKg != null ? String(profile.carbsPerKg) : '',
      });
      if (profile.language) {
        setLanguage(profile.language);
        if (i18n.language !== profile.language) {
          i18n.changeLanguage(profile.language);
          localStorage.setItem('kcal_lang', profile.language);
        }
      }
    }
  }, [profile]);

  const changeLanguage = (lang: string) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    localStorage.setItem('kcal_lang', lang);
  };

  const updateMut = useMutation({
    mutationFn: () => updateProfile({
      calorieLimit: form.calorieLimit ? Number(form.calorieLimit) : null,
      leanBodyMass: form.leanBodyMass ? Number(form.leanBodyMass) : null,
      proteinPerKg: form.proteinPerKg ? Number(form.proteinPerKg) : null,
      fatPerKg: form.fatPerKg ? Number(form.fatPerKg) : null,
      carbsPerKg: form.carbsPerKg ? Number(form.carbsPerKg) : null,
      language,
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });

  const handleExport = async () => {
    const blob = await exportCsv(exportFrom || undefined, exportTo || undefined);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'kcal-export.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const importMut = useMutation({
    mutationFn: (file: File) => importCsv(file),
    onSuccess: (data) => { setImportResult(data); qc.invalidateQueries({ queryKey: ['meals'] }); },
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setImportResult(null); importMut.mutate(file); }
  };

  const goals = profile && profile.leanBodyMass && profile.proteinPerKg ? {
    protein: Number(profile.leanBodyMass) * Number(profile.proteinPerKg),
    fat: Number(profile.leanBodyMass) * Number(profile.fatPerKg || 0),
    carbs: Number(profile.leanBodyMass) * Number(profile.carbsPerKg || 0),
  } : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>{t('profile.title')}</h1>
        <Button variant="secondary" onClick={clearAuth}>{t('nav.signOut')}</Button>
      </div>

      {/* Avatar */}
      <Card style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 26,
          background: 'var(--brand-light)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <IconUser color="var(--brand)" size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{user?.email}</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{t('profile.member')}</div>
        </div>
      </Card>

      {/* Language */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('profile.language')}</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ code: 'en', label: t('profile.languageEn') }, { code: 'ru', label: t('profile.languageRu') }].map(l => (
            <button key={l.code} onClick={() => changeLanguage(l.code)} style={{
              padding: '8px 18px', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer',
              fontSize: 14, fontWeight: 600,
              background: language === l.code ? 'var(--brand-light)' : 'var(--card)',
              color: language === l.code ? 'var(--brand)' : 'var(--text-sec)',
              borderColor: language === l.code ? 'var(--brand)' : 'var(--border)',
            }}>
              {l.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Theme */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('profile.theme')}</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          {([
            { value: 'light' as ThemeMode, label: t('profile.themeLight') },
            { value: 'dark' as ThemeMode, label: t('profile.themeDark') },
            { value: 'system' as ThemeMode, label: t('profile.themeSystem') },
          ]).map(opt => (
            <button key={opt.value} onClick={() => setTheme(opt.value)} style={{
              padding: '8px 18px', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer',
              fontSize: 14, fontWeight: 600,
              background: themeMode === opt.value ? 'var(--brand-light)' : 'var(--card)',
              color: themeMode === opt.value ? 'var(--brand)' : 'var(--text-sec)',
              borderColor: themeMode === opt.value ? 'var(--brand)' : 'var(--border)',
            }}>
              {opt.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Calorie limit */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('profile.dailyCalorieLimit')}</h3>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Input
            label={t('profile.calorieLimit')}
            type="number"
            min={0}
            placeholder={t('profile.notSet')}
            value={form.calorieLimit}
            onChange={e => setForm(f => ({ ...f, calorieLimit: e.target.value }))}
            style={{ maxWidth: 200 }}
          />
          <Button variant="secondary" size="sm" onClick={() => setForm(f => ({ ...f, calorieLimit: '' }))}>{t('common.clear')}</Button>
        </div>
      </Card>

      {/* Macro goals */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{t('profile.macroGoals')}</h3>
        <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 14 }}>{t('profile.macroGoalsHint')}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 400 }}>
          <Input label={t('profile.leanBodyMass')} type="number" min={0} value={form.leanBodyMass} onChange={e => setForm(f => ({ ...f, leanBodyMass: e.target.value }))} />
          <div />
          <Input label={t('profile.proteinPerKg')} type="number" min={0} step={0.1} value={form.proteinPerKg} onChange={e => setForm(f => ({ ...f, proteinPerKg: e.target.value }))} />
          <Input label={t('profile.fatPerKg')} type="number" min={0} step={0.1} value={form.fatPerKg} onChange={e => setForm(f => ({ ...f, fatPerKg: e.target.value }))} />
          <Input label={t('profile.carbsPerKg')} type="number" min={0} step={0.1} value={form.carbsPerKg} onChange={e => setForm(f => ({ ...f, carbsPerKg: e.target.value }))} />
        </div>
        {goals && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--bg)', borderRadius: 10, fontSize: 13, display: 'flex', gap: 16 }}>
            <span style={{ color: 'var(--protein)' }}>P <b>{fmt(goals.protein)}g</b></span>
            <span style={{ color: 'var(--fat)' }}>F <b>{fmt(goals.fat)}g</b></span>
            <span style={{ color: 'var(--carbs)' }}>C <b>{fmt(goals.carbs)}g</b></span>
          </div>
        )}
      </Card>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={() => updateMut.mutate()} disabled={updateMut.isPending}>
          {updateMut.isPending ? t('common.saving') : (
            <><IconCheck color="#fff" size={16} /> {t('profile.saveChanges')}</>
          )}
        </Button>
      </div>

      {/* Export */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('profile.exportData')}</h3>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <Input label={t('profile.from')} type="date" value={exportFrom} onChange={e => setExportFrom(e.target.value)} />
          <Input label={t('profile.to')} type="date" value={exportTo} onChange={e => setExportTo(e.target.value)} />
          <Button variant="secondary" onClick={handleExport}>
            <IconDownload color="var(--text)" size={16} /> {t('profile.downloadCsv')}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setExportFrom(''); setExportTo(''); }} style={{ alignSelf: 'flex-end', paddingBottom: 9 }}>
            {t('profile.allHistory')}
          </Button>
        </div>
      </Card>

      {/* Import */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{t('profile.importData')}</h3>
        <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 14 }}>{t('profile.importHint')}</p>
        <label style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px',
          border: '1px dashed var(--border-strong)', borderRadius: 10, cursor: 'pointer', fontSize: 14,
          background: 'var(--bg)', color: 'var(--text-sec)',
        }}>
          <IconUpload color="var(--text-sec)" size={16} /> {t('profile.selectCsvFile')}
          <input type="file" accept=".csv" onChange={handleImport} style={{ display: 'none' }} />
        </label>
        {importMut.isPending && <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-sec)' }}>{t('profile.importing')}</p>}
        {importResult && (
          <div style={{ marginTop: 12, padding: '12px 14px', background: 'var(--bg)', borderRadius: 10, fontSize: 13 }}>
            <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <IconCheck color="var(--brand)" size={16} /> {t('profile.importComplete')}
            </div>
            <div>{t('profile.rowsProcessed')}: <b>{importResult.rowsProcessed}</b></div>
            <div>{t('profile.imported')}: <b style={{ color: 'var(--brand)' }}>{importResult.imported}</b></div>
            <div>{t('profile.skippedDuplicates')}: <b>{importResult.skipped}</b></div>
            {importResult.errors.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ color: 'var(--danger)', fontWeight: 600 }}>{t('profile.errors')} ({importResult.errors.length}):</div>
                {importResult.errors.slice(0, 5).map((e, i) => <div key={i} style={{ fontSize: 12, color: 'var(--danger)' }}>{e}</div>)}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
