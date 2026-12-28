import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProducts, createProduct, updateProduct, deleteProduct, lookupNutrition, identifyProduct } from '../api';
import { compressImages } from '../utils/compressImage';
import type { Product } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import ProdIcon from '../components/ui/ProdIcon';
import { fmt } from '../utils/format';
import MacroFields from '../components/ui/MacroFields';
import ConfirmSheet from '../components/ui/ConfirmSheet';
import { showToast } from '../components/ui/Toast';
import { IconPlus, IconSearch, IconEdit, IconTrash, IconSparkle, IconCamera, IconClose } from '../components/ui/Icons';

interface FormState { name: string; kcal: number | null; protein: number | null; fat: number | null; carbs: number | null; }
const empty: FormState = { name: '', kcal: null, protein: null, fat: null, carbs: null };

export default function ProductsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'catalog' | 'mine'>('all');
  const [modal, setModal] = useState<Product | 'new' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoHint, setPhotoHint] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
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

  const deleteWithUndo = (p: Product) => {
    const snapshot = { name: p.name, kcal: p.kcal, protein: p.protein, fat: p.fat, carbs: p.carbs };
    deleteMut.mutate(p.id, {
      onSuccess: () => showToast({
        text: t('common.deleted'),
        actionLabel: t('common.undo'),
        onAction: () => createProduct(snapshot).then(() => qc.invalidateQueries({ queryKey: ['products'] })),
      }),
    });
  };

  // guards against an outdated async response overwriting newer user input
  const requestSeq = useRef(0);

  const sourceHint = (source: string, clarification?: string | null) => {
    const parts: string[] = [];
    const key = ({ LABEL: 'products.sourceLabel', ESTIMATED: 'products.sourceEstimated',
                   UNKNOWN: 'products.sourceUnknown', CATALOG: 'products.sourceCatalog' } as Record<string, string>)[source];
    if (key) parts.push(t(key));
    if (clarification) parts.push(clarification);
    return parts.join(' · ');
  };

  const handleAiAutofill = async () => {
    if (!form.name.trim() || aiLoading) return;
    const seq = ++requestSeq.current;
    setAiLoading(true);
    setAiError('');
    setPhotoHint('');
    try {
      const result = await lookupNutrition(form.name);
      if (seq !== requestSeq.current) return; // stale response
      if (result.source !== 'UNKNOWN') {
        setForm(f => ({ ...f, kcal: result.kcal, protein: result.protein, fat: result.fat, carbs: result.carbs }));
      }
      setPhotoHint(sourceHint(result.source,
        result.requiresClarification ? result.clarificationQuestion : null));
    } catch {
      if (seq === requestSeq.current) setAiError(t('products.aiError'));
    } finally {
      if (seq === requestSeq.current) setAiLoading(false);
    }
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || photoLoading) return;
    const seq = ++requestSeq.current;
    setPhotoLoading(true);
    setPhotoHint('');
    setAiError('');
    try {
      const compressed = await compressImages(Array.from(files));
      // the search text, if any, refines recognition (variant, preparation)
      const result = await identifyProduct(compressed, search);
      if (seq !== requestSeq.current) return; // stale response
      setForm({
        name: result.name || '',
        kcal: result.nutritionFound ? result.kcal : null,
        protein: result.nutritionFound ? result.protein : null,
        fat: result.nutritionFound ? result.fat : null,
        carbs: result.nutritionFound ? result.carbs : null,
      });
      if (result.nutritionFound) {
        setPhotoHint(sourceHint(result.source,
          result.requiresClarification ? result.clarificationQuestion : null));
      } else {
        setPhotoHint(result.requiresClarification && result.clarificationQuestion
          ? result.clarificationQuestion
          : t('products.nutritionNotFound'));
      }
      setModal('new');
    } catch {
      if (seq === requestSeq.current) {
        setAiError(t('products.aiError'));
        setModal('new');
      }
    } finally {
      if (seq === requestSeq.current) setPhotoLoading(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const openNew = () => { setForm(empty); setAiError(''); setPhotoHint(''); setModal('new'); };

  useEffect(() => {
    const handler = () => openNew();
    window.addEventListener('kcal-open-add-product', handler);
    return () => window.removeEventListener('kcal-open-add-product', handler);
  }, []);
  const openEdit = (p: Product) => {
    setForm({ name: p.name, kcal: p.kcal, protein: p.protein, fat: p.fat, carbs: p.carbs });
    setPhotoHint('');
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
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handlePhotoSelect}
        style={{ display: 'none' }}
      />

      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.6, textTransform: 'uppercase', color: 'var(--ink3, var(--text-ter))' }}>{t('products.title')}</div>
          <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8 }}>{t('products.title')}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={() => photoInputRef.current?.click()} disabled={photoLoading}>
            <IconCamera color="var(--brand)" size={16} /> {photoLoading ? t('products.analyzing') : t('products.addByPhoto')}
          </Button>
          <Button onClick={openNew}>
            <IconPlus color="#fff" size={16} /> {t('products.newProduct')}
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }}>
          <IconSearch color="var(--text-ter)" size={16} />
          <input
            placeholder={t('products.searchPlaceholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: 'var(--text)', fontFamily: 'inherit' }}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="clear" style={{
              width: 32, height: 32, margin: '0 -6px 0 0', border: 'none', background: 'transparent',
              cursor: 'pointer', color: 'var(--ink3, var(--text-ter))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7,
            }}><IconClose size={15} /></button>
          )}
        </div>
        <button className="mobile-only" onClick={() => photoInputRef.current?.click()} disabled={photoLoading} style={{
          width: 44, height: 44, borderRadius: 10,
          background: 'var(--card)', cursor: 'pointer', border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          opacity: photoLoading ? 0.5 : 1,
        }}>
          <IconCamera color="var(--brand)" size={20} />
        </button>
        <button className="mobile-only" onClick={openNew} style={{
          width: 44, height: 44, borderRadius: 10, border: 'none',
          background: 'var(--brand)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <IconPlus color="#fff" size={20} />
        </button>
      </div>
      <div style={{ display: 'flex' }}>
        {(['all', 'catalog', 'mine'] as const).map(t2 => (
          <button key={t2} onClick={() => setTab(t2)} style={{
            minHeight: 44, padding: '10px 6px', marginRight: 20, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            background: 'transparent',
            borderBottom: tab === t2 ? '2px solid var(--accent, var(--brand))' : '2px solid transparent',
            color: tab === t2 ? 'var(--accent, var(--brand))' : 'var(--text-sec)',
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
                <span style={{ color: 'var(--ink2, var(--text-sec))' }}>P {fmt(p.protein)}g</span>
                <span style={{ color: 'var(--ink2, var(--text-sec))' }}>F {fmt(p.fat)}g</span>
                <span style={{ color: 'var(--ink2, var(--text-sec))' }}>C {fmt(p.carbs)}g</span>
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
                <button onClick={() => setConfirmDelete(p)} style={iconBtnStyle}>
                  <IconTrash color="var(--danger)" size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </Card>

      {confirmDelete && (
        <ConfirmSheet
          title={t('products.deleteProduct')}
          message={t('common.undoHint')}
          onConfirm={() => { deleteWithUndo(confirmDelete); setConfirmDelete(null); }}
          onClose={() => setConfirmDelete(null)}
        />
      )}

      {photoLoading && (
        <Modal title={t('products.analyzing')} onClose={() => {}} maxWidth={340}>
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-sec)' }}>
            <div style={{ fontSize: 32, marginBottom: 12, animation: 'fadeIn 500ms ease infinite alternate' }}>
              <IconCamera color="var(--brand)" size={48} />
            </div>
            {t('products.analyzing')}
          </div>
        </Modal>
      )}

      {modal && (
        <Modal title={modal === 'new' ? t('products.newProduct') : t('products.editProduct')} onClose={() => setModal(null)} maxWidth={440}>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label={t('common.name')} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            {modal === 'new' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="secondary" size="sm" onClick={() => photoInputRef.current?.click()} disabled={photoLoading}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <IconCamera color="var(--brand)" size={14} /> {t('products.addByPhoto')}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleAiAutofill} disabled={!form.name.trim() || aiLoading}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    {aiLoading ? t('products.aiLoading') : (<><IconSparkle color="var(--brand)" size={14} /> {t('products.aiAutofill')}</>)}
                  </Button>
                </div>
                {photoHint && <div style={{ fontSize: 12, color: 'var(--warning, orange)', marginTop: 2 }}>{photoHint}</div>}
                {aiError && <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 2 }}>{aiError}</div>}
              </div>
            )}
            <MacroFields
              kcal={form.kcal} protein={form.protein} fat={form.fat} carbs={form.carbs}
              onChange={(field, v) => setForm(f => ({ ...f, [field]: v }))}
            />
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
  width: 44, height: 44, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
