import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createProduct, lookupNutrition, identifyProduct } from '../api';
import type { NutritionSource } from '../api';
import { compressImages } from '../utils/compressImage';
import type { Product } from '../types';
import MacroFields from './ui/MacroFields';
import Button from './ui/Button';
import { IconPlus, IconSparkle, IconCamera } from './ui/Icons';

interface Props {
  name: string;
  onCreated: (product: Product) => void;
}

export default function CreateProductInline({ name, onCreated }: Props) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [productName, setProductName] = useState(name);

  // follow the search text while collapsed; once expanded the user's edits win
  useEffect(() => {
    if (!expanded) setProductName(name);
  }, [name, expanded]);
  const [kcal, setKcal] = useState<number | null>(null);
  const [protein, setProtein] = useState<number | null>(null);
  const [fat, setFat] = useState<number | null>(null);
  const [carbs, setCarbs] = useState<number | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [photoHint, setPhotoHint] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
  // guards against an outdated async response overwriting newer user input
  const requestSeq = useRef(0);
  const qc = useQueryClient();

  const sourceHint = (source: NutritionSource, clarification?: string | null) => {
    const parts: string[] = [];
    const key = { LABEL: 'products.sourceLabel', ESTIMATED: 'products.sourceEstimated',
                  UNKNOWN: 'products.sourceUnknown', CATALOG: 'products.sourceCatalog' }[source];
    if (key) parts.push(t(key));
    if (clarification) parts.push(clarification);
    return parts.join(' · ');
  };

  const handleAiAutofill = async () => {
    if (aiLoading || !productName.trim()) return;
    const seq = ++requestSeq.current;
    setAiLoading(true);
    setAiError('');
    setPhotoHint('');
    try {
      const result = await lookupNutrition(productName);
      if (seq !== requestSeq.current) return; // stale response
      if (result.source !== 'UNKNOWN') {
        setKcal(result.kcal);
        setProtein(result.protein);
        setFat(result.fat);
        setCarbs(result.carbs);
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
      // the typed name refines recognition (product variant, preparation method)
      const result = await identifyProduct(compressed, productName);
      if (seq !== requestSeq.current) return; // stale response
      if (result.name) setProductName(result.name);
      if (result.nutritionFound) {
        setKcal(result.kcal);
        setProtein(result.protein);
        setFat(result.fat);
        setCarbs(result.carbs);
        setPhotoHint(sourceHint(result.source,
          result.requiresClarification ? result.clarificationQuestion : null));
      } else {
        setPhotoHint(result.requiresClarification && result.clarificationQuestion
          ? result.clarificationQuestion
          : t('products.nutritionNotFound'));
      }
    } catch {
      if (seq === requestSeq.current) setAiError(t('products.aiError'));
    } finally {
      if (seq === requestSeq.current) setPhotoLoading(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const mutation = useMutation({
    mutationFn: () => createProduct({
      name: productName,
      kcal: kcal || 0,
      protein: protein || 0,
      fat: fat || 0,
      carbs: carbs || 0,
    }),
    onSuccess: (product) => {
      qc.invalidateQueries({ queryKey: ['products'] });
      onCreated(product);
    },
  });

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        style={{
          width: '100%', padding: '10px 12px',
          border: 'none', background: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
          color: 'var(--brand)', fontSize: 14, fontWeight: 600,
        }}
      >
        <IconPlus color="var(--brand)" size={16} />
        {t('common.createAndAdd', { name })}
      </button>
    );
  }

  return (
    <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handlePhotoSelect}
        style={{ display: 'none' }}
      />
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)' }}>
        {t('common.quickCreate')}: <span style={{ color: 'var(--text)' }}>{productName}</span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <Button variant="secondary" size="sm" onClick={() => photoInputRef.current?.click()} disabled={photoLoading}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {photoLoading ? t('products.analyzing') : (<><IconCamera color="var(--brand)" size={14} /> {t('products.addByPhoto')}</>)}
        </Button>
        <Button variant="secondary" size="sm" onClick={handleAiAutofill} disabled={aiLoading}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {aiLoading ? t('products.aiLoading') : (<><IconSparkle color="var(--brand)" size={14} /> {t('products.aiAutofill')}</>)}
        </Button>
      </div>
      {photoHint && <div style={{ fontSize: 11, color: 'orange', marginTop: -4 }}>{photoHint}</div>}
      {aiError && <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: -4 }}>{aiError}</div>}
      <MacroFields
        compact
        kcal={kcal} protein={protein} fat={fat} carbs={carbs}
        onChange={(field, v) => ({ kcal: setKcal, protein: setProtein, fat: setFat, carbs: setCarbs }[field])(v)}
      />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button variant="secondary" size="sm" onClick={() => setExpanded(false)}>{t('common.cancel')}</Button>
        <Button size="sm" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          {mutation.isPending ? t('common.saving') : t('common.add')}
        </Button>
      </div>
    </div>
  );
}
