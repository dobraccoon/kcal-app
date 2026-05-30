import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProducts, createProduct, updateProduct, deleteProduct, lookupNutrition } from '../api';
import type { Product } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import ProdIcon from '../components/ui/ProdIcon';
import { fmt } from '../utils/format';
import NumericInput from '../components/ui/NumericInput';
import { IconPlus, IconSearch, IconEdit, IconTrash, IconSparkle } from '../components/ui/Icons';

interface FormState { name: string; kcal: number | null; protein: number | null; fat: number | null; carbs: number | null; }
const empty: FormState = { name: '', kcal: null, protein: null, fat: null, carbs: null };

export default function ProductsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'catalog' | 'mine'>('all');
  const [modal, setModal] = useState<Product | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const qc = useQueryClient();

  const { data: products = [] } = useQuery({
    queryKey: ['products', search, tab],
    queryFn: () => getProducts(search, tab === 'all' ? undefined : tab),
  });

  const createMut = useMutation({
    mutationFn: () => createProduct({ name: form.name, kcal: form.kcal || 0, protein: form.protein || 0, fat: form.fat || 0, carbs: form.carbs || 0 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); setModal(null); },
  });

  const updateMut = useMutation({
    mutationFn: (id: number) => updateProduct(id, { name: form.name, kcal: form.kcal || 0, protein: form.protein || 0, fat: form.fat || 0, carbs: form.carbs || 0 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); setModal(null); },
  });

  const deleteMut = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });

  const handleAiAutofill = async () => {
    if (!form.name.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const result = await lookupNutrition(form.name);
      setForm(f => ({ ...f, kcal: result.kcal, protein: result.protein, fat: result.fat, carbs: result.carbs }));
    } catch {
      setAiError(t('products.aiError'));
    } finally {
      setAiLoading(false);
    }
  };

  const openNew = () => { setForm(empty); setAiError(''); setModal('new'); };
  const openEdit = (p: Product) => {
    setForm({ name: p.name, kcal: p.kcal, protein: p.protein, fat: p.fat, carbs: p.carbs });
    setModal(p);
  };

  const save = () => {
    if (modal === 'new') createMut.mutate();
    else if (modal && typeof modal === 'object') updateMut.mutate(modal.id);
  };

  const tabLabels: Record<string, string> = {
    all: t('products.all'),
    catalog: t('products.catalog'),
    mine: t('products.mine'),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>{t('products.title')}</h1>
        <Button onClick={openNew}>
          <IconPlus color="#fff" size={16} /> {t('products.newProduct')}
        </Button>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10 }}>
          <IconSearch color="var(--text-ter)" size={16} />
          <input
            placeholder={t('products.searchPlaceholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: 'var(--text)', fontFamily: 'inherit' }}
          />
        </div>
        <button className="mobile-only" onClick={openNew} style={{
          width: 42, height: 42, borderRadius: 10, border: 'none',
          background: 'var(--brand)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <IconPlus color="#fff" size={20} />
        </button>
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {(['all', 'catalog', 'mine'] as const).map(t2 => (
          <button key={t2} onClick={() => setTab(t2)} style={{
            padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            background: tab === t2 ? 'var(--brand-light)' : 'var(--bg)',
            color: tab === t2 ? 'var(--brand)' : 'var(--text-sec)',
          }}>
            {tabLabels[t2]}
          </button>
        ))}
      </div>

      <Card>
        {products.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-ter)' }}>
            {search ? t('products.noProductsFound') : t('products.noProducts')}
          </div>
        )}
        {products.map((p, i) => (
          <div key={p.id} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 16px',
            borderBottom: i < products.length - 1 ? '1px solid var(--border)' : 'none',
          }}>
            <ProdIcon name={p.name} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)', display: 'flex', gap: 8, marginTop: 2 }}>
                <span>{fmt(p.kcal)} {t('common.kcal')}</span>
                <span style={{ color: 'var(--protein)' }}>P {fmt(p.protein)}g</span>
                <span style={{ color: 'var(--fat)' }}>F {fmt(p.fat)}g</span>
                <span style={{ color: 'var(--carbs)' }}>C {fmt(p.carbs)}g</span>
              </div>
            </div>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, flexShrink: 0,
              background: p.mine ? 'var(--brand-light)' : 'var(--bg)',
              color: p.mine ? 'var(--brand)' : 'var(--text-ter)',
            }}>
              {p.mine ? t('products.tagMine') : t('products.tagCatalog')}
            </span>
            {p.mine && (
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => openEdit(p)} style={iconBtnStyle}>
                  <IconEdit color="var(--text-ter)" size={16} />
                </button>
                <button onClick={() => { if (confirm(t('common.delete') + '?')) deleteMut.mutate(p.id); }} style={iconBtnStyle}>
                  <IconTrash color="var(--danger)" size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </Card>

      {modal && (
        <Modal title={modal === 'new' ? t('products.newProduct') : t('products.editProduct')} onClose={() => setModal(null)} maxWidth={440}>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label={t('common.name')} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            {modal === 'new' && (
              <div>
                <Button variant="secondary" size="sm" onClick={handleAiAutofill} disabled={!form.name.trim() || aiLoading}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  {aiLoading ? t('products.aiLoading') : (<><IconSparkle color="var(--brand)" size={14} /> {t('products.aiAutofill')}</>)}
                </Button>
                {aiError && <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4 }}>{aiError}</div>}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <NumericInput label={t('products.caloriesPer100g')} nullable decimal min={0} value={form.kcal} onChange={v => setForm(f => ({ ...f, kcal: v }))} />
              <NumericInput label={t('products.proteinG')} nullable decimal min={0} value={form.protein} onChange={v => setForm(f => ({ ...f, protein: v }))} />
              <NumericInput label={t('products.fatG')} nullable decimal min={0} value={form.fat} onChange={v => setForm(f => ({ ...f, fat: v }))} />
              <NumericInput label={t('products.carbsG')} nullable decimal min={0} value={form.carbs} onChange={v => setForm(f => ({ ...f, carbs: v }))} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(null)}>{t('common.cancel')}</Button>
              <Button onClick={save} disabled={!form.name || createMut.isPending || updateMut.isPending}>{t('common.save')}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

const iconBtnStyle: React.CSSProperties = {
  width: 30, height: 30, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
