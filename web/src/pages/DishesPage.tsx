import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getDishes, getProducts, createDish, updateDish, deleteDish } from '../api';
import type { Dish, Product } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import ProdIcon from '../components/ui/ProdIcon';
import { fmt } from '../utils/format';
import NumericInput from '../components/ui/NumericInput';
import CreateProductInline from '../components/CreateProductInline';
import ConfirmSheet from '../components/ui/ConfirmSheet';
import { showToast } from '../components/ui/Toast';
import { IconPlus, IconSearch, IconEdit, IconTrash } from '../components/ui/Icons';

interface IngRow { productId: number; productName: string; grams: number; }

export default function DishesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Dish | null>(null);
  const [modal, setModal] = useState<Dish | 'new' | null>(null);
  const [dishName, setDishName] = useState('');
  const [ingredients, setIngredients] = useState<IngRow[]>([]);
  const [ingSearch, setIngSearch] = useState('');
  const qc = useQueryClient();

  const { data: dishes = [] } = useQuery({ queryKey: ['dishes', search], queryFn: () => getDishes(search) });
  const { data: products = [] } = useQuery({ queryKey: ['products', ingSearch], queryFn: () => getProducts(ingSearch) });

  const createMut = useMutation({
    mutationFn: () => createDish({ name: dishName, ingredients: ingredients.map(i => ({ productId: i.productId, grams: i.grams })) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dishes'] }); setModal(null); },
  });
  const updateMut = useMutation({
    mutationFn: (id: number) => updateDish(id, { name: dishName, ingredients: ingredients.map(i => ({ productId: i.productId, grams: i.grams })) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dishes'] }); setModal(null); },
  });
  const deleteMut = useMutation({
    mutationFn: deleteDish,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dishes'] }),
  });

  const deleteWithUndo = (dish: Dish) => {
    const snapshot = { name: dish.name, ingredients: dish.ingredients.map(i => ({ productId: i.productId, grams: Number(i.grams) })) };
    deleteMut.mutate(dish.id, {
      onSuccess: () => showToast({
        text: t('common.deleted'),
        actionLabel: t('common.undo'),
        onAction: () => createDish(snapshot).then(() => qc.invalidateQueries({ queryKey: ['dishes'] })),
      }),
    });
  };

  const openNew = () => { setDishName(''); setIngredients([]); setModal('new'); };
  const openEdit = (d: Dish) => {
    setDishName(d.name);
    setIngredients(d.ingredients.map(i => ({ productId: i.productId, productName: i.productName, grams: Number(i.grams) })));
    setModal(d);
  };
  const addIng = (p: Product) => {
    setIngredients(r => [...r, { productId: p.id, productName: p.name, grams: 100 }]);
    setIngSearch('');
  };
  const save = () => {
    if (modal === 'new') createMut.mutate();
    else if (modal && typeof modal === 'object') updateMut.mutate(modal.id);
  };

  // Listen for FAB event from mobile tab bar
  useEffect(() => {
    const handler = () => openNew();
    window.addEventListener('kcal-open-add-dish', handler);
    return () => window.removeEventListener('kcal-open-add-dish', handler);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8 }}>{t('dishes.title')}</h1>
        <Button onClick={openNew}>
          <IconPlus color="#fff" size={16} /> {t('dishes.newDish')}
        </Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }}>
        <IconSearch color="var(--text-ter)" size={16} />
        <input
          placeholder={t('dishes.searchPlaceholder')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: 'var(--text)', fontFamily: 'inherit' }}
        />
      </div>

      {dishes.length === 0 && (
        <Card style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', opacity: 0.3, marginBottom: 8 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M3 12a9 9 0 0118 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              <path d="M2 12h20M5 16h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <div style={{ fontWeight: 600 }}>{t('dishes.noDishes')}</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4, marginBottom: 16 }}>{t('dishes.noDishesHint')}</div>
          <Button size="sm" onClick={openNew}>{t('dishes.createDish')}</Button>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {dishes.map(dish => (
          <Card key={dish.id} style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
              <ProdIcon name={dish.name} size={40} dish />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{dish.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2, display: 'flex', gap: 8 }}>
                  <span>{fmt(dish.kcalPer100)} {t('common.kcal')}/100g</span>
                  <span style={{ color: 'var(--ink2, var(--text-sec))' }}>P {fmt(dish.proteinPer100)}g</span>
                  <span style={{ color: 'var(--ink2, var(--text-sec))' }}>F {fmt(dish.fatPer100)}g</span>
                  <span style={{ color: 'var(--ink2, var(--text-sec))' }}>C {fmt(dish.carbsPer100)}g</span>
                  <span style={{ color: 'var(--text-ter)' }}>{fmt(dish.totalGrams)}g {t('dishes.total')}</span>
                </div>
              </div>
              <button onClick={() => openEdit(dish)} style={iconBtnStyle}>
                <IconEdit color="var(--text-ter)" size={16} />
              </button>
              <button onClick={() => setConfirmDelete(dish)} style={iconBtnStyle}>
                <IconTrash color="var(--danger)" size={16} />
              </button>
            </div>
            <div style={{ padding: '10px 16px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {dish.ingredients.map(ing => (
                <span key={ing.productId} style={{
                  fontSize: 12, padding: '3px 8px', background: 'var(--bg)', borderRadius: 20, color: 'var(--text-sec)',
                }}>
                  {ing.productName} {fmt(Number(ing.grams))}g
                </span>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {confirmDelete && (
        <ConfirmSheet
          title={t('dishes.deleteDish')}
          message={t('common.undoHint')}
          onConfirm={() => { deleteWithUndo(confirmDelete); setConfirmDelete(null); }}
          onClose={() => setConfirmDelete(null)}
        />
      )}
      {modal && (
        <Modal title={modal === 'new' ? t('dishes.newDish') : t('dishes.editDish')} onClose={() => setModal(null)} maxWidth={540}>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label={t('dishes.dishName')} value={dishName} onChange={e => setDishName(e.target.value)} placeholder={t('dishes.dishNamePlaceholder')} />

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8 }}>{t('dishes.ingredients')}</div>
              {ingredients.map((ing, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ flex: 1, fontSize: 14 }}>{ing.productName}</div>
                  <NumericInput
                    value={ing.grams}
                    min={1}
                    onChange={v => setIngredients(r => r.map((x, j) => j === i ? { ...x, grams: v } : x))}
                    style={{ width: 70, padding: '6px', textAlign: 'center' }}
                  />
                  <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>g</span>
                  <button onClick={() => setIngredients(r => r.filter((_, j) => j !== i))} style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <IconTrash color="var(--danger)" size={16} />
                  </button>
                </div>
              ))}

              <div style={{ marginTop: 8, position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10 }}>
                  <IconSearch color="var(--text-ter)" size={16} />
                  <input
                    placeholder={t('dishes.addIngredient')}
                    value={ingSearch}
                    onChange={e => setIngSearch(e.target.value)}
                    style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: 'var(--text)', fontFamily: 'inherit' }}
                  />
                </div>
                {ingSearch && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                    border: '1px solid var(--border)', borderTop: 'none', borderRadius: '0 0 10px 10px',
                    background: 'var(--card)', maxHeight: 180, overflow: 'auto',
                  }}>
                    {(() => {
                      const filtered = products.filter(p => p.name.toLowerCase().includes(ingSearch.toLowerCase()));
                      return (
                        <>
                          {filtered.slice(0, 15).map(p => (
                            <button key={p.id} onClick={() => addIng(p)} style={{
                              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                              padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left',
                              borderBottom: '1px solid var(--border)',
                            }}>
                              <div style={{ flex: 1, fontSize: 14 }}>{p.name}</div>
                              <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{fmt(p.kcal)} {t('common.kcal')}</div>
                            </button>
                          ))}
                          {filtered.length === 0 && ingSearch.trim() && (
                            <div style={{ borderTop: '1px solid var(--border)' }}>
                              <CreateProductInline
                                name={ingSearch.trim()}
                                onCreated={(p) => {
                                  addIng(p);
                                }}
                              />
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(null)}>{t('common.cancel')}</Button>
              <Button onClick={save} disabled={!dishName || ingredients.length === 0}>{t('common.save')}</Button>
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
