import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMeals, getProfile, deleteMeal, createMeal } from '../api';
import { today, shiftDate, dateLabel, fmt } from '../utils/format';
import type { Meal } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import MacroBar from '../components/ui/MacroBar';
import MealChip from '../components/ui/MealChip';
import AddMealModal from '../components/AddMealModal';
import ConfirmSheet from '../components/ui/ConfirmSheet';
import { showToast } from '../components/ui/Toast';
import { IconPlus, IconEdit, IconTrash, IconChevLeft, IconChevRight } from '../components/ui/Icons';

export default function StatsPage() {
  const { t } = useTranslation();
  const [date, setDate] = useState(today());
  const [addModal, setAddModal] = useState<{ meal?: Meal; type?: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Meal | null>(null);
  const qc = useQueryClient();

  const { data: meals = [] } = useQuery({ queryKey: ['meals', date], queryFn: () => getMeals(date) });
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const deleteMutation = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['meals'] }),
  });

  const deleteWithUndo = (meal: Meal) => {
    const snapshot = {
      date: meal.date, type: meal.type,
      items: meal.items.map(it => ({ kind: it.kind, referenceId: it.referenceId, grams: it.grams })),
    };
    deleteMutation.mutate(meal.id, {
      onSuccess: () => showToast({
        text: t('dashboard.mealDeleted'),
        actionLabel: t('common.undo'),
        onAction: () => createMeal(snapshot).then(() => qc.invalidateQueries({ queryKey: ['meals'] })),
      }),
    });
  };

  // Listen for FAB event from mobile tab bar
  useEffect(() => {
    const handler = () => setAddModal({});
    window.addEventListener('kcal-open-add-meal', handler);
    return () => window.removeEventListener('kcal-open-add-meal', handler);
  }, []);

  const totals = meals.reduce((acc, m) => ({
    kcal: acc.kcal + m.totalKcal,
    protein: acc.protein + m.totalProtein,
    fat: acc.fat + m.totalFat,
    carbs: acc.carbs + m.totalCarbs,
  }), { kcal: 0, protein: 0, fat: 0, carbs: 0 });

  const limit = profile?.calorieLimit;
  const over = limit ? totals.kcal > limit : false;
  const todayStr = today();
  const canGoForward = date < todayStr;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      {/* Date navigation - desktop */}
      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink3, var(--text-ter))', letterSpacing: 1.6, textTransform: 'uppercase' }}>{t('stats.title')}</div>
          <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8, marginTop: 8 }}>{dateLabel(date)}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {date !== todayStr && (
            <Button variant="secondary" size="sm" onClick={() => setDate(todayStr)}>{t('common.today')}</Button>
          )}
          <input
            type="date"
            value={date}
            max={todayStr}
            onChange={e => setDate(e.target.value)}
            style={{ padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, color: 'var(--text)', background: 'var(--card)' }}
          />
          <button onClick={() => setDate(d => shiftDate(d, -1))} style={navBtn}>
            <IconChevLeft color="var(--text-sec)" size={16} />
          </button>
          <button onClick={() => canGoForward && setDate(d => shiftDate(d, 1))} disabled={!canGoForward} style={{ ...navBtn, opacity: canGoForward ? 1 : 0.3 }}>
            <IconChevRight color="var(--text-sec)" size={16} />
          </button>
          <Button size="sm" onClick={() => setAddModal({})}>
            <IconPlus color="#fff" size={14} /> {t('common.add')}
          </Button>
        </div>
      </div>

      {/* Date navigation - mobile */}
      <div className="mobile-only" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => setDate(d => shiftDate(d, -1))} style={navBtn}>
            <IconChevLeft color="var(--text-sec)" size={16} />
          </button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{dateLabel(date)}</div>
          </div>
          <button onClick={() => canGoForward && setDate(d => shiftDate(d, 1))} disabled={!canGoForward} style={{ ...navBtn, opacity: canGoForward ? 1 : 0.3 }}>
            <IconChevRight color="var(--text-sec)" size={16} />
          </button>
        </div>
        {date !== todayStr && (
          <div style={{ textAlign: 'center' }}>
            <Button variant="secondary" size="sm" onClick={() => setDate(todayStr)}>{t('common.today')}</Button>
          </div>
        )}
      </div>

      <div className="dash-hero">
        <div className="dash-ring">
          <ProgressRing value={totals.kcal} max={limit || 2000} size={156} stroke={6} over={over}
            label={fmt(totals.kcal)} sublabel={limit ? `/ ${fmt(limit)}` : t('common.kcal')} />
        </div>
        <div className="dash-macros">
          <MacroBar label={t('macros.protein')} value={totals.protein} goal={profile?.proteinGoal} divider />
          <MacroBar label={t('macros.fat')} value={totals.fat} goal={profile?.fatGoal} divider />
          <MacroBar label={t('macros.carbs')} value={totals.carbs} goal={profile?.carbsGoal} />
        </div>
      </div>

      {meals.length === 0 ? (
        <Card style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', opacity: 0.3, marginBottom: 8 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <div style={{ fontWeight: 600 }}>{t('stats.noMeals')}</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>{t('stats.noMealsHint')}</div>
        </Card>
      ) : (
        ['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
          const typeMeals = meals.filter(m => m.type === type);
          if (!typeMeals.length) return null;
          return (
            <Card key={type} style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <MealChip type={type} size="sm" />
              </div>
              {typeMeals.map((meal, i) => (
                <div key={meal.id} style={{
                  padding: '12px 16px', borderBottom: i < typeMeals.length - 1 ? '1px solid var(--border)' : 'none',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
                    </div>
                    <div style={{ display: 'flex', gap: 10, fontSize: 12, marginTop: 4 }}>
                      <b>{fmt(meal.totalKcal)} kcal</b>
                      <span style={{ color: 'var(--ink2, var(--text-sec))' }}>P {fmt(meal.totalProtein)}g</span>
                      <span style={{ color: 'var(--ink2, var(--text-sec))' }}>F {fmt(meal.totalFat)}g</span>
                      <span style={{ color: 'var(--ink2, var(--text-sec))' }}>C {fmt(meal.totalCarbs)}g</span>
                    </div>
                  </div>
                  <button onClick={() => setAddModal({ meal })} style={iconBtnStyle}>
                    <IconEdit color="var(--text-ter)" size={16} />
                  </button>
                  <button onClick={() => setConfirmDelete(meal)} style={iconBtnStyle}>
                    <IconTrash color="var(--danger)" size={16} />
                  </button>
                </div>
              ))}
            </Card>
          );
        })
      )}

      {confirmDelete && (
        <ConfirmSheet
          title={t('dashboard.deleteMeal')}
          message={t('common.undoHint')}
          onConfirm={() => { deleteWithUndo(confirmDelete); setConfirmDelete(null); }}
          onClose={() => setConfirmDelete(null)}
        />
      )}
      {addModal && (
        <AddMealModal
          initialMeal={addModal.meal}
          initialType={addModal.type}
          defaultDate={date}
          onClose={() => setAddModal(null)}
          onSaved={() => { setAddModal(null); qc.invalidateQueries({ queryKey: ['meals'] }); }}
        />
      )}
    </div>
  );
}

const navBtn: React.CSSProperties = {
  width: 44, height: 44, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card)',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
};

const iconBtnStyle: React.CSSProperties = {
  width: 44, height: 44, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
