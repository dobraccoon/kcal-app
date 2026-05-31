import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProducts, getDishes, createMeal, updateMeal } from '../api';
import type { Meal, Product, Dish, SearchItem } from '../types';
import CreateProductInline from './CreateProductInline';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';
import { fmt } from '../utils/format';
import NumericInput from './ui/NumericInput';
import { IconSearch, IconTrash } from './ui/Icons';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

interface ItemRow {
  key: string;
  item: SearchItem;
  grams: number;
}

interface Props {
  initialMeal?: Meal;
  initialType?: string;
  defaultDate: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function AddMealModal({ initialMeal, initialType, defaultDate, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const [type, setType] = useState(initialMeal?.type || initialType || 'breakfast');
  const [date, setDate] = useState(initialMeal?.date || defaultDate);
  const [rows, setRows] = useState<ItemRow[]>(() =>
    initialMeal ? initialMeal.items.map(it => ({
      key: String(it.id),
      item: { id: it.referenceId, kind: it.kind, name: it.name, kcalPer100: it.kcalPer100, proteinPer100: it.proteinPer100, fatPer100: it.fatPer100, carbsPer100: it.carbsPer100 },
      grams: it.grams,
    })) : []
  );
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const { data: products = [] } = useQuery({ queryKey: ['products', search], queryFn: () => getProducts(search) });
  const { data: dishes = [] } = useQuery({ queryKey: ['dishes', search], queryFn: () => getDishes(search) });

  const searchItems: SearchItem[] = [
    ...products.map(p => ({ id: p.id, kind: 'product' as const, name: p.name, kcalPer100: p.kcal, proteinPer100: p.protein, fatPer100: p.fat, carbsPer100: p.carbs, catalog: p.catalog, mine: p.mine })),
    ...dishes.map(d => ({ id: d.id, kind: 'dish' as const, name: d.name, kcalPer100: d.kcalPer100, proteinPer100: d.proteinPer100, fatPer100: d.fatPer100, carbsPer100: d.carbsPer100 })),
  ].filter(it => !search || it.name.toLowerCase().includes(search.toLowerCase()));

  const save = useMutation({
    mutationFn: () => {
      const items = rows.map(r => ({ kind: r.item.kind, referenceId: r.item.id, grams: r.grams }));
      return initialMeal
        ? updateMeal(initialMeal.id, { date, type, items })
        : createMeal({ date, type, items });
    },
    onSuccess: onSaved,
  });

  const addItem = (item: SearchItem) => {
    setRows(r => [...r, { key: `${item.kind}-${item.id}-${Date.now()}`, item, grams: 100 }]);
    setSearch('');
    setShowSearch(false);
  };

  const totals = rows.reduce((acc, r) => {
    const f = r.grams / 100;
    return { kcal: acc.kcal + r.item.kcalPer100 * f, protein: acc.protein + r.item.proteinPer100 * f, fat: acc.fat + r.item.fatPer100 * f, carbs: acc.carbs + r.item.carbsPer100 * f };
  }, { kcal: 0, protein: 0, fat: 0, carbs: 0 });

  return (
    <Modal title={initialMeal ? t('meals.editMeal') : t('meals.newMeal')} onClose={onClose} maxWidth={600}>
      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Type + Date */}
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', display: 'block', marginBottom: 4 }}>{t('meals.type')}</label>
            <select value={type} onChange={e => setType(e.target.value)} style={{
              width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, background: 'var(--card)', color: 'var(--text)', fontFamily: 'inherit',
            }}>
              {MEAL_TYPES.map(mt => <option key={mt} value={mt}>{t(`meals.${mt}`)}</option>)}
            </select>
          </div>
          <Input label={t('meals.date')} type="date" value={date} onChange={e => setDate(e.target.value)} style={{ flex: 1 }} />
        </div>

        {/* Items */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8 }}>{t('meals.items')}</div>
          {rows.length === 0 && (
            <div style={{ fontSize: 13, color: 'var(--text-ter)', textAlign: 'center', padding: 12 }}>{t('meals.noItems')}</div>
          )}
          {rows.map((row, i) => (
            <div key={row.key} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: '1px solid var(--border)',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{row.item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                  {fmt(row.item.kcalPer100 * row.grams / 100)} {t('common.kcal')} · P {fmt(row.item.proteinPer100 * row.grams / 100)}g
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <NumericInput
                  value={row.grams}
                  min={1}
                  onChange={v => setRows(r => r.map((x, j) => j === i ? { ...x, grams: v } : x))}
                  style={{ width: 70, padding: '6px 8px', textAlign: 'center' }}
                />
                <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>g</span>
              </div>
              <button onClick={() => setRows(r => r.filter((_, j) => j !== i))}
                style={{ width: 28, height: 28, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconTrash color="var(--danger)" size={15} />
              </button>
            </div>
          ))}
        </div>

        {/* Search */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10 }}>
            <IconSearch color="var(--text-ter)" size={16} />
            <input
              placeholder={t('meals.searchPlaceholder')}
              value={search}
              onChange={e => { setSearch(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: 'var(--text)', fontFamily: 'inherit' }}
            />
          </div>
          {showSearch && (
            <div style={{
              border: '1px solid var(--border)', borderTop: 'none', borderRadius: '0 0 8px 8px',
              maxHeight: 220, overflow: 'auto', background: 'var(--card)',
            }}>
              {searchItems.slice(0, 30).map(item => (
                <button key={`${item.kind}-${item.id}`} onClick={() => addItem(item)} style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
                    background: item.kind === 'dish' ? 'var(--brand-light)' : (item.mine ? '#EDE8F5' : 'var(--bg)'),
                    color: item.kind === 'dish' ? 'var(--brand)' : (item.mine ? '#6B48A8' : 'var(--text-ter)'),
                  }}>
                    {item.kind === 'dish' ? t('meals.tagDish') : item.mine ? t('meals.tagMine') : t('meals.tagCatalog')}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{fmt(item.kcalPer100)} {t('common.kcal')}/100g</div>
                  </div>
                </button>
              ))}
              {searchItems.length === 0 && search.trim() && (
                <div>
                  <div style={{ padding: 12, fontSize: 13, color: 'var(--text-ter)', textAlign: 'center' }}>
                    {t('common.noResults')}
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)' }}>
                    <CreateProductInline
                      name={search.trim()}
                      onCreated={(p) => {
                        addItem({ id: p.id, kind: 'product', name: p.name, kcalPer100: p.kcal, proteinPer100: p.protein, fatPer100: p.fat, carbsPer100: p.carbs });
                      }}
                    />
                  </div>
                </div>
              )}
              <button onClick={() => setShowSearch(false)} style={{
                width: '100%', padding: '8px', border: 'none', background: 'var(--bg)', cursor: 'pointer',
                fontSize: 13, color: 'var(--text-sec)',
              }}>
                {t('common.close')}
              </button>
            </div>
          )}
        </div>

        {/* Totals */}
        {rows.length > 0 && (
          <div style={{
            padding: '12px 14px', background: 'var(--bg)', borderRadius: 10,
            display: 'flex', gap: 16, fontSize: 13,
          }}>
            <span><b>{fmt(totals.kcal)}</b> {t('common.kcal')}</span>
            <span style={{ color: 'var(--ink2, var(--text-sec))' }}>P <b>{fmt(totals.protein)}g</b></span>
            <span style={{ color: 'var(--ink2, var(--text-sec))' }}>F <b>{fmt(totals.fat)}g</b></span>
            <span style={{ color: 'var(--ink2, var(--text-sec))' }}>C <b>{fmt(totals.carbs)}g</b></span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button
            onClick={() => save.mutate()}
            disabled={rows.length === 0 || save.isPending}
          >
            {save.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
