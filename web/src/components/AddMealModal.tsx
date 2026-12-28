import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProducts, getDishes, createMeal, updateMeal, deleteMeal } from '../api';
import type { Meal, SearchItem } from '../types';
import CreateProductInline from './CreateProductInline';
import Button from './ui/Button';
import ConfirmSheet from './ui/ConfirmSheet';
import { showToast } from './ui/Toast';
import ProdIcon from './ui/ProdIcon';
import { fmt } from '../utils/format';
import { IconSearch, IconPlus, IconClose, IconTrash } from './ui/Icons';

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
  const [date] = useState(initialMeal?.date || defaultDate);
  const [rows, setRows] = useState<ItemRow[]>(() =>
    initialMeal ? initialMeal.items.map(it => ({
      key: String(it.id),
      item: { id: it.referenceId, kind: it.kind, name: it.name, kcalPer100: it.kcalPer100, proteinPer100: it.proteinPer100, fatPer100: it.fatPer100, carbsPer100: it.carbsPer100 },
      grams: it.grams,
    })) : []
  );
  const [search, setSearch] = useState('');
  const [picking, setPicking] = useState<SearchItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  const doDelete = () => {
    if (!initialMeal) return;
    const snapshot = {
      date: initialMeal.date, type: initialMeal.type,
      items: initialMeal.items.map(it => ({ kind: it.kind, referenceId: it.referenceId, grams: it.grams })),
    };
    deleteMeal(initialMeal.id).then(() => {
      showToast({
        text: t('dashboard.mealDeleted'),
        actionLabel: t('common.undo'),
        onAction: () => createMeal(snapshot).then(onSaved),
      });
      onSaved();
    });
  };

  const addItem = (item: SearchItem, grams: number) => {
    setRows(r => [...r, { key: `${item.kind}-${item.id}-${Date.now()}`, item, grams }]);
    setSearch('');
    setPicking(null);
  };

  const totals = rows.reduce((acc, r) => {
    const f = r.grams / 100;
    return { kcal: acc.kcal + r.item.kcalPer100 * f, protein: acc.protein + r.item.proteinPer100 * f, fat: acc.fat + r.item.fatPer100 * f, carbs: acc.carbs + r.item.carbsPer100 * f };
  }, { kcal: 0, protein: 0, fat: 0, carbs: 0 });

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return createPortal(
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      background: 'var(--paper, var(--card))',
      display: 'flex', flexDirection: 'column',
      animation: 'slideUp 240ms ease',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '16px 20px', borderBottom: '1px solid var(--line, var(--border))',
        flexShrink: 0,
      }}>
        <button onClick={onClose} style={iconBtn}>
          <IconClose size={20} />
        </button>
        <div style={{ flex: 1, fontSize: 17, fontWeight: 600, letterSpacing: -0.3 }}>
          {initialMeal ? t('meals.editMeal') : t('meals.newMeal')}
        </div>
        {initialMeal && (
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <IconTrash size={16} /> <span className="desktop-only">{t('common.delete')}</span>
          </Button>
        )}
        {/* on mobile the primary CTA lives in a sticky bottom bar (thumb zone) */}
        <Button className="desktop-only" variant="solid" onClick={() => save.mutate()} disabled={rows.length === 0 || save.isPending}>
          {save.isPending ? t('common.saving') : t('common.save')}
        </Button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: 20 }}>
        {/* Meal type selector — 4 column grid */}
        <div style={eyebrow}>{t('meals.newMeal')}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, margin: '12px 0 32px' }}>
          {MEAL_TYPES.map(ty => {
            const active = type === ty;
            return (
              <button key={ty} onClick={() => setType(ty)} style={{
                minHeight: 44, padding: '12px 8px',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--line2, var(--border))'}`,
                background: active ? 'var(--accent-soft, var(--brand-light))' : 'transparent',
                color: 'var(--ink, var(--text))',
                fontSize: 13, fontWeight: active ? 600 : 500,
                cursor: 'pointer', borderRadius: 8, fontFamily: 'inherit',
                transition: 'all 120ms',
              }}>{t(`meals.${ty}`)}</button>
            );
          })}
        </div>

        {/* Added items */}
        {rows.length > 0 && (
          <div style={{ marginBottom: 28 }}>
            <div style={eyebrow}>{t('meals.items')}</div>
            <div style={{ border: '1px solid var(--line2, var(--border))', borderRadius: 8, marginTop: 12 }}>
              {rows.map((row, i) => {
                const calc = {
                  kcal: row.item.kcalPer100 * row.grams / 100,
                  p: row.item.proteinPer100 * row.grams / 100,
                  f: row.item.fatPer100 * row.grams / 100,
                  c: row.item.carbsPer100 * row.grams / 100,
                };
                return (
                  <div key={row.key} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '14px 16px',
                    borderBottom: i < rows.length - 1 ? '1px solid var(--line, var(--border))' : 'none',
                  }}>
                    <ProdIcon name={row.item.name} size={36} dish={row.item.kind === 'dish'} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.item.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink2, var(--text-sec))', marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                        {fmt(calc.kcal)} {t('common.kcal')} · P {fmt(calc.p)} · F {fmt(calc.f)} · C {fmt(calc.c)}
                      </div>
                    </div>
                    {/* Compact gram input */}
                    <div style={{
                      display: 'flex', alignItems: 'center',
                      border: '1px solid var(--line2, var(--border))', borderRadius: 7,
                      padding: '0 10px', height: 34, width: 88,
                      background: 'var(--paper, var(--card))',
                    }}>
                      <input type="number" value={row.grams}
                        onChange={e => setRows(r => r.map((x, j) => j === i ? { ...x, grams: Number(e.target.value) || 0 } : x))}
                        style={{
                          width: '100%', border: 'none', outline: 'none', background: 'transparent',
                          fontSize: 13, color: 'var(--ink, var(--text))', fontFamily: 'inherit',
                          textAlign: 'right', fontVariantNumeric: 'tabular-nums',
                        }}
                      />
                      <span style={{ fontSize: 11, color: 'var(--ink3, var(--text-ter))', marginLeft: 4 }}>{t('common.g')}</span>
                    </div>
                    <button onClick={() => setRows(r => r.filter((_, j) => j !== i))} style={iconBtn}>
                      <IconClose size={16} color="var(--ink3, var(--text-ter))" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Running total */}
        {rows.length > 0 && (
          <div style={{
            border: '1px solid var(--ink, var(--text))', marginBottom: 28,
            display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr',
          }}>
            <div style={{ padding: '16px 18px', borderRight: '1px solid var(--line2, var(--border))' }}>
              <div style={eyebrow}>{t('meals.total')}</div>
              <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.8, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>
                {fmt(totals.kcal)}<span style={{ fontSize: 13, fontWeight: 450, color: 'var(--ink3, var(--text-ter))' }}> {t('common.kcal')}</span>
              </div>
            </div>
            {[
              [t('macros.protein'), fmt(totals.protein)],
              [t('macros.fat'), fmt(totals.fat)],
              [t('macros.carbs'), fmt(totals.carbs)],
            ].map(([label, val], i) => (
              <div key={i} style={{ padding: '16px 14px', borderRight: i < 2 ? '1px solid var(--line2, var(--border))' : 'none' }}>
                <div style={{ ...eyebrow, fontSize: 10 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.4, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>
                  {val}<span style={{ fontSize: 11, fontWeight: 450, color: 'var(--ink3, var(--text-ter))' }}> {t('common.g')}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search */}
        <div style={eyebrow}>{t('meals.addItem')}</div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 9, height: 44, padding: '0 14px',
          background: 'var(--paper, var(--card))',
          border: '1px solid var(--line2, var(--border))', borderRadius: 8,
          margin: '12px 0',
        }}>
          <IconSearch color="var(--ink3, var(--text-ter))" size={16} />
          <input
            placeholder={t('meals.searchPlaceholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              flex: 1, border: 'none', outline: 'none', background: 'transparent',
              fontSize: 14, color: 'var(--ink, var(--text))', fontFamily: 'inherit',
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="clear" style={{
              width: 32, height: 32, margin: '0 -6px 0 0', border: 'none', background: 'transparent',
              cursor: 'pointer', color: 'var(--ink3, var(--text-ter))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7,
            }}><IconClose size={15} /></button>
          )}
        </div>

        {/* Product/dish picker — flat rows */}
        <div style={{ border: '1px solid var(--line2, var(--border))', borderRadius: 8, overflow: 'hidden' }}>
          {searchItems.length === 0 && search.trim() && (
            <div>
              <div style={{ padding: 16, fontSize: 13, color: 'var(--ink3, var(--text-ter))', textAlign: 'center' }}>
                {t('common.noResults')}
              </div>
              <div style={{ borderTop: '1px solid var(--line, var(--border))' }}>
                <CreateProductInline
                  name={search.trim()}
                  onCreated={(p) => {
                    addItem({ id: p.id, kind: 'product', name: p.name, kcalPer100: p.kcal, proteinPer100: p.protein, fatPer100: p.fat, carbsPer100: p.carbs }, 100);
                  }}
                />
              </div>
            </div>
          )}
          {searchItems.slice(0, 30).map((item, i) => (
            <button key={`${item.kind}-${item.id}`} onClick={() => setPicking(item)}
              style={{
                width: '100%', textAlign: 'left', border: 'none', background: 'transparent',
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px',
                borderBottom: i < Math.min(searchItems.length, 30) - 1 ? '1px solid var(--line, var(--border))' : 'none',
              }}>
              <ProdIcon name={item.name} size={34} dish={item.kind === 'dish'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {item.name}
                  {item.kind === 'dish' && (
                    <span style={{
                      fontSize: 9.5, fontWeight: 600, letterSpacing: 0.8,
                      color: 'var(--accent)', border: '1px solid var(--accent)',
                      padding: '1px 5px', borderRadius: 3, textTransform: 'uppercase',
                    }}>{t('meals.tagDish')}</span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink2, var(--text-sec))', marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(item.kcalPer100)} {t('common.kcal')} · P {fmt(item.proteinPer100)} · F {fmt(item.fatPer100)} · C {fmt(item.carbsPer100)} · {t('common.per100g')}
                </div>
              </div>
              <span style={{ color: 'var(--ink3, var(--text-ter))', display: 'flex', flexShrink: 0 }}>
                <IconPlus size={18} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Sticky save CTA — mobile only, thumb zone, with running total */}
      <div className="mobile-only" style={{
        flexShrink: 0, padding: '12px 20px', borderTop: '1px solid var(--line, var(--border))',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        background: 'var(--paper, var(--card))',
      }}>
        <Button variant="solid" size="lg" onClick={() => save.mutate()}
          disabled={rows.length === 0 || save.isPending}
          style={{ width: '100%' }}>
          {save.isPending ? t('common.saving')
            : `${t('common.save')}${rows.length ? ` · ${rows.length} · ${fmt(totals.kcal)} ${t('common.kcal')}` : ''}`}
        </Button>
      </div>

      {confirmDelete && (
        <ConfirmSheet
          title={t('dashboard.deleteMeal')}
          message={t('common.undoHint')}
          onConfirm={() => { setConfirmDelete(false); doDelete(); }}
          onClose={() => setConfirmDelete(false)}
        />
      )}

      {/* Grams entry sheet */}
      {picking && (
        <GramSheet
          item={picking}
          onClose={() => setPicking(null)}
          onConfirm={(grams) => addItem(picking, grams)}
        />
      )}
    </div>,
    document.body
  );
}

/* ── Grams entry sheet (bottom sheet mobile, dialog desktop) ── */
function GramSheet({ item, onClose, onConfirm }: { item: SearchItem; onClose: () => void; onConfirm: (g: number) => void }) {
  const { t } = useTranslation();
  const [grams, setGrams] = useState(100);
  const g = Number(grams) || 0;
  const calc = { kcal: item.kcalPer100 * g / 100, p: item.proteinPer100 * g / 100, f: item.fatPer100 * g / 100, c: item.carbsPer100 * g / 100 };
  const presets = [50, 100, 150, 200, 250];

  return createPortal(
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(18,18,14,0.42)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      animation: 'fadeIn 160ms ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 420,
        background: 'var(--paper, var(--card))',
        border: '1px solid var(--line2, var(--border))',
        borderRadius: '16px 16px 0 0',
        overflow: 'hidden',
        animation: 'slideUp 260ms ease',
      }}>
        {/* Product header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 18px', borderBottom: '1px solid var(--line, var(--border))',
        }}>
          <ProdIcon name={item.name} size={40} dish={item.kind === 'dish'} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: -0.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.name}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink3, var(--text-ter))', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {fmt(item.kcalPer100)} {t('common.kcal')} · {t('common.per100g')}
            </div>
          </div>
          <button onClick={onClose} style={iconBtn}>
            <IconClose size={18} color="var(--ink3, var(--text-ter))" />
          </button>
        </div>

        <div style={{ padding: 18 }}>
          {/* Weight input */}
          <div style={eyebrow}>{t('meals.weight')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
            {/* ±10 g steppers — faster than the keyboard for small corrections */}
            <button onClick={() => setGrams(v => Math.max(5, (Number(v) || 0) - 10))} aria-label="-10" style={stepperBtn}>−</button>
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--line2, var(--border))', borderRadius: 10, height: 64,
            }}>
              <input autoFocus type="number" value={grams}
                onChange={e => setGrams(Number(e.target.value) || 0)}
                onKeyDown={e => { if (e.key === 'Enter' && g > 0) onConfirm(g); }}
                style={{
                  width: 110, textAlign: 'right', fontSize: 32, fontWeight: 600,
                  border: 'none', outline: 'none', background: 'transparent',
                  color: 'var(--ink, var(--text))', fontFamily: 'inherit',
                  fontVariantNumeric: 'tabular-nums',
                }}
              />
              <span style={{ fontSize: 17, color: 'var(--ink3, var(--text-ter))', marginLeft: 8 }}>{t('common.g')}</span>
            </div>
            <button onClick={() => setGrams(v => (Number(v) || 0) + 10)} aria-label="+10" style={stepperBtn}>+</button>
          </div>

          {/* Preset chips */}
          <div style={{ display: 'flex', gap: 7, marginTop: 12 }}>
            {presets.map(val => {
              const active = g === val;
              return (
                <button key={val} onClick={() => setGrams(val)} style={{
                  flex: 1, padding: '9px 0', minHeight: 40,
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--line2, var(--border))'}`,
                  background: active ? 'var(--accent-soft, var(--brand-light))' : 'var(--paper, var(--card))',
                  color: active ? 'var(--accent)' : 'var(--ink2, var(--text-sec))',
                  borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'inherit', fontVariantNumeric: 'tabular-nums',
                }}>{val}</button>
              );
            })}
          </div>

          {/* Total */}
          <div style={{
            marginTop: 18, paddingTop: 16,
            borderTop: '1px solid var(--line, var(--border))',
            display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
          }}>
            <div style={eyebrow}>{t('meals.total')}</div>
            <div style={{ fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.8 }}>{fmt(calc.kcal)}</span>
              <span style={{ fontSize: 13, color: 'var(--ink3, var(--text-ter))' }}> {t('common.kcal')}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>
            {[
              [t('macros.protein'), calc.p],
              [t('macros.fat'), calc.f],
              [t('macros.carbs'), calc.c],
            ].map(([label, val]) => (
              <div key={label as string} style={{ fontSize: 12.5, color: 'var(--ink2, var(--text-sec))' }}>
                <span style={{ color: 'var(--ink3, var(--text-ter))' }}>{label}</span> {fmt(val as number)} {t('common.g')}
              </div>
            ))}
          </div>
        </div>

        {/* Add button */}
        <div style={{ padding: '0 18px', paddingBottom: 'calc(18px + env(safe-area-inset-bottom, 0px))' }}>
          <Button variant="solid" size="lg" onClick={() => g > 0 && onConfirm(g)} disabled={g <= 0}
            style={{ width: '100%', justifyContent: 'center' }}>
            <IconPlus size={16} /> {t('meals.addItem')}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}

const eyebrow: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, letterSpacing: 1.6,
  textTransform: 'uppercase', color: 'var(--ink3, var(--text-ter))',
};

const stepperBtn: React.CSSProperties = {
  width: 48, height: 48, flexShrink: 0, borderRadius: 10,
  border: '1px solid var(--line2, var(--border))', background: 'var(--paper, var(--card))',
  color: 'var(--ink, var(--text))', fontSize: 22, fontWeight: 500,
  cursor: 'pointer', fontFamily: 'inherit',
};

const iconBtn: React.CSSProperties = {
  width: 44, height: 44, borderRadius: 8, border: 'none',
  background: 'transparent', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--ink3, var(--text-ter))',
};
