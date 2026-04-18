import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile, exportCsv, importCsv } from '../api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { fmt } from '../utils/format';
import { useAuth } from '../hooks/useAuth';
import type { ImportResult } from '../types';
import { IconDownload, IconUpload, IconCheck, IconUser } from '../components/ui/Icons';

export default function ProfilePage() {
  const { clearAuth, user } = useAuth();
  const qc = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const [form, setForm] = useState({
    calorieLimit: '',
    bodyWeight: '',
    proteinPerKg: '',
    fatPerKg: '',
    carbsPerKg: '',
  });
  const [exportFrom, setExportFrom] = useState('');
  const [exportTo, setExportTo] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        calorieLimit: profile.calorieLimit != null ? String(profile.calorieLimit) : '',
        bodyWeight: profile.bodyWeight != null ? String(profile.bodyWeight) : '',
        proteinPerKg: profile.proteinPerKg != null ? String(profile.proteinPerKg) : '',
        fatPerKg: profile.fatPerKg != null ? String(profile.fatPerKg) : '',
        carbsPerKg: profile.carbsPerKg != null ? String(profile.carbsPerKg) : '',
      });
    }
  }, [profile]);

  const updateMut = useMutation({
    mutationFn: () => updateProfile({
      calorieLimit: form.calorieLimit ? Number(form.calorieLimit) : null,
      bodyWeight: form.bodyWeight ? Number(form.bodyWeight) : null,
      proteinPerKg: form.proteinPerKg ? Number(form.proteinPerKg) : null,
      fatPerKg: form.fatPerKg ? Number(form.fatPerKg) : null,
      carbsPerKg: form.carbsPerKg ? Number(form.carbsPerKg) : null,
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

  const goals = profile && profile.bodyWeight && profile.proteinPerKg ? {
    protein: Number(profile.bodyWeight) * Number(profile.proteinPerKg),
    fat: Number(profile.bodyWeight) * Number(profile.fatPerKg || 0),
    carbs: Number(profile.bodyWeight) * Number(profile.carbsPerKg || 0),
  } : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>Profile</h1>
        <Button variant="secondary" onClick={clearAuth}>Sign out</Button>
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
          <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>KCal member</div>
        </div>
      </Card>

      {/* Calorie limit */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Daily calorie limit</h3>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Input
            label="Calorie limit (kcal)"
            type="number"
            min={0}
            placeholder="Not set"
            value={form.calorieLimit}
            onChange={e => setForm(f => ({ ...f, calorieLimit: e.target.value }))}
            style={{ maxWidth: 200 }}
          />
          <Button variant="secondary" size="sm" onClick={() => setForm(f => ({ ...f, calorieLimit: '' }))}>Clear</Button>
        </div>
      </Card>

      {/* Macro goals */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Macro goals</h3>
        <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 14 }}>Set your body weight and macros per kg to auto-calculate goals.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 400 }}>
          <Input label="Body weight (kg)" type="number" min={0} value={form.bodyWeight} onChange={e => setForm(f => ({ ...f, bodyWeight: e.target.value }))} />
          <div />
          <Input label="Protein (g/kg)" type="number" min={0} step={0.1} value={form.proteinPerKg} onChange={e => setForm(f => ({ ...f, proteinPerKg: e.target.value }))} />
          <Input label="Fat (g/kg)" type="number" min={0} step={0.1} value={form.fatPerKg} onChange={e => setForm(f => ({ ...f, fatPerKg: e.target.value }))} />
          <Input label="Carbs (g/kg)" type="number" min={0} step={0.1} value={form.carbsPerKg} onChange={e => setForm(f => ({ ...f, carbsPerKg: e.target.value }))} />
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
          {updateMut.isPending ? 'Saving…' : (
            <><IconCheck color="#fff" size={16} /> Save changes</>
          )}
        </Button>
      </div>

      {/* Export */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Export data</h3>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <Input label="From" type="date" value={exportFrom} onChange={e => setExportFrom(e.target.value)} />
          <Input label="To" type="date" value={exportTo} onChange={e => setExportTo(e.target.value)} />
          <Button variant="secondary" onClick={handleExport}>
            <IconDownload color="var(--text)" size={16} /> Download CSV
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setExportFrom(''); setExportTo(''); }} style={{ alignSelf: 'flex-end', paddingBottom: 9 }}>
            All history
          </Button>
        </div>
      </Card>

      {/* Import */}
      <Card style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Import data</h3>
        <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 14 }}>Upload a CSV file in the same format as the export.</p>
        <label style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px',
          border: '1px dashed var(--border-strong)', borderRadius: 10, cursor: 'pointer', fontSize: 14,
          background: 'var(--bg)', color: 'var(--text-sec)',
        }}>
          <IconUpload color="var(--text-sec)" size={16} /> Select CSV file
          <input type="file" accept=".csv" onChange={handleImport} style={{ display: 'none' }} />
        </label>
        {importMut.isPending && <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-sec)' }}>Importing…</p>}
        {importResult && (
          <div style={{ marginTop: 12, padding: '12px 14px', background: 'var(--bg)', borderRadius: 10, fontSize: 13 }}>
            <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <IconCheck color="var(--brand)" size={16} /> Import complete
            </div>
            <div>Rows processed: <b>{importResult.rowsProcessed}</b></div>
            <div>Imported: <b style={{ color: 'var(--brand)' }}>{importResult.imported}</b></div>
            <div>Skipped (duplicates): <b>{importResult.skipped}</b></div>
            {importResult.errors.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ color: 'var(--danger)', fontWeight: 600 }}>Errors ({importResult.errors.length}):</div>
                {importResult.errors.slice(0, 5).map((e, i) => <div key={i} style={{ fontSize: 12, color: 'var(--danger)' }}>{e}</div>)}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
