import { CSSProperties, useId } from 'react';
import { useTranslation } from 'react-i18next';
import NumericInput from './NumericInput';

export type MacroField = 'kcal' | 'protein' | 'fat' | 'carbs';

interface Props {
  kcal: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  onChange: (field: MacroField, value: number | null) => void;
  /** Smaller paddings/fonts for inline quick-create forms. */
  compact?: boolean;
}

/**
 * Nutrition inputs (per 100 g) with permanent labels: a group caption and a
 * 2×2 grid — Calories (kcal) / Protein (g) on the first row, Fat (g) /
 * Carbs (g) on the second. Labels stay visible in every state; placeholders
 * are visual hints only and never become actual values.
 */
export default function MacroFields({ kcal, protein, fat, carbs, onChange, compact }: Props) {
  const { t } = useTranslation();
  const idPrefix = useId();

  const labelStyle: CSSProperties = {
    fontSize: compact ? 12 : 13,
    fontWeight: 500,
    color: 'var(--text-sec)',
  };
  const inputStyle: CSSProperties | undefined = compact
    ? { padding: '7px 10px', fontSize: 14 }
    : undefined;

  const fields: { key: MacroField; value: number | null; label: string; unit: string; placeholder: string }[] = [
    { key: 'kcal', value: kcal, label: t('products.calories'), unit: t('common.kcal'), placeholder: '0' },
    { key: 'protein', value: protein, label: t('macros.protein'), unit: t('common.grams'), placeholder: '0.0' },
    { key: 'fat', value: fat, label: t('macros.fat'), unit: t('common.grams'), placeholder: '0.0' },
    { key: 'carbs', value: carbs, label: t('macros.carbs'), unit: t('common.grams'), placeholder: '0.0' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={labelStyle}>{t('products.per100g')}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: compact ? 8 : 12, rowGap: compact ? 10 : 12 }}>
        {fields.map(f => (
          <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label htmlFor={`${idPrefix}-${f.key}`} style={labelStyle}>
              {f.label} <span style={{ color: 'var(--text-ter)' }}>({f.unit})</span>
            </label>
            <NumericInput
              id={`${idPrefix}-${f.key}`}
              nullable
              decimal
              min={0}
              value={f.value}
              onChange={v => onChange(f.key, v)}
              placeholder={f.placeholder}
              style={inputStyle}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
