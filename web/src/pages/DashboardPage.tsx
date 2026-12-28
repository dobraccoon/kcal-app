import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMeals, getProfile, deleteMeal, createMeal } from '../api';
import { today, dateLabel, fmt } from '../utils/format';
import type { Meal } from '../types';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import MacroBar from '../components/ui/MacroBar';
import AddMealModal from '../components/AddMealModal';
import ConfirmSheet from '../components/ui/ConfirmSheet';
import { showToast } from '../components/ui/Toast';
import { IconPlus, IconEdit, IconTrash, IconDish } from '../components/ui/Icons';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [date] = useState(today());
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

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', animation: 'fadeIn 200ms ease' }}>
      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 24 }}>
        <div>
          <div style={eyebrow}>{t('dashboard.overview')}</div>
          <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8, marginTop: 8 }}>{dateLabel(date)}</h1>
        </div>
        <Button variant="outline" onClick={() => setAddModal({})}>
          <IconPlus color="currentColor" size={16} /> {t('dashboard.addMeal')}
        </Button>
      </div>
      <div className="desktop-only" style={{ height: 1, background: 'var(--ink, var(--text))' }} />

      {/* Calorie ring + macro table (flat, per design mock) */}
      <div className="dash-hero">
        <div className="dash-ring">
          <ProgressRing
            value={totals.kcal}
            max={limit || 2000}
            size={156} stroke={6}
            over={over}
            label={fmt(totals.kcal)}
            sublabel={limit ? `/ ${fmt(limit)}` : t('common.kcal')}
          />
          <div style={{ marginTop: 20 }}>
            <div style={eyebrow}>{t('dashboard.calories')}</div>
            <div style={{ fontSize: 14, color: 'var(--ink2, var(--text-sec))', marginTop: 7, ...NUM }}>
              {limit
                ? over
                  ? <b style={{ color: 'var(--danger)' }}>{t('dashboard.kcalOver', { count: fmt(totals.kcal - limit) })}</b>
                  : <b style={{ color: 'var(--ink, var(--text))' }}>{t('dashboard.kcalLeft', { count: fmt(limit - totals.kcal) })}</b>
                : <span>{t('dashboard.noCalorieLimit')}</span>
              }
            </div>
          </div>
        </div>
        <div className="dash-macros">
          <MacroBar label={t('macros.protein')} value={totals.protein} goal={profile?.proteinGoal} divider />
          <MacroBar label={t('macros.fat')} value={totals.fat} goal={profile?.fatGoal} divider />
          <MacroBar label={t('macros.carbs')} value={totals.carbs} goal={profile?.carbsGoal} />
        </div>
      </div>

      <div style={{ height: 1, background: 'var(--line, var(--border))' }} />

      {/* Meals */}
      <div style={{ paddingTop: 24 }}>
        <div style={{ ...eyebrow, marginBottom: 4 }}>
          {t('dashboard.meals')} — {dateLabel(date)}
        </div>
        {meals.length === 0 && (
          <div style={{ padding: '48px 0', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14, color: 'var(--ink3, var(--text-ter))' }}>
              <IconDish color="currentColor" size={34} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{t('dashboard.noMeals')}</div>
            <div style={{ fontSize: 13, color: 'var(--ink3, var(--text-ter))', marginTop: 5, marginBottom: 20 }}>{t('dashboard.noMealsHint')}</div>
            <Button variant="outline" size="sm" onClick={() => setAddModal({})}>
              <IconPlus color="currentColor" size={15} /> {t('dashboard.addMeal')}
            </Button>
          </div>
        )}
        {mealTypes.map(type =>
          meals.filter(m => m.type === type).map(meal => (
            <MealRow key={meal.id} meal={meal}
              onEdit={() => setAddModal({ meal })}
              onDelete={() => setConfirmDelete(meal)} />
          ))
        )}
        {meals.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 22 }}>
            {mealTypes.filter(t => !meals.some(m => m.type === t)).map(type => (
              <button key={type} onClick={() => setAddModal({ type })} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 14px', background: 'transparent',
                border: '1px solid var(--line2, var(--border-strong))', borderRadius: 7,
                fontSize: 13, fontWeight: 500, color: 'var(--ink2, var(--text-sec))', cursor: 'pointer', fontFamily: 'inherit',
              }}>
                <IconPlus color="currentColor" size={14} /> {t(`meals.${type}`)}
              </button>
            ))}
          </div>
        )}
      </div>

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

function MealRow({ meal, onEdit, onDelete }: { meal: Meal; onEdit: () => void; onDelete: () => void; }) {
  const { t } = useTranslation();
  const itemsText = meal.items.map(it => `${it.name} ${it.grams}${t('common.grams')}`).join('  ·  ');
  return (
    <div className="dash-meal-row">
      <div className="dash-meal-head" onClick={onEdit}>
        <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: -0.2, color: 'var(--ink, var(--text))' }}>
          {t(`meals.${meal.type}`)}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent, var(--brand))', ...NUM }}>
          {fmt(meal.totalKcal)} {t('common.kcal')}
        </span>
      </div>
      <div style={{ fontSize: 13.5, color: 'var(--ink2, var(--text-sec))', lineHeight: 1.5, cursor: 'pointer' }} onClick={onEdit}>
        {itemsText}
      </div>
      <div className="dash-meal-actions">
        <button onClick={(e) => { e.stopPropagation(); onEdit(); }} style={iconBtnStyle}>
          <IconEdit color="var(--text-ter)" size={15} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }} style={iconBtnStyle}>
          <IconTrash color="var(--danger)" size={15} />
        </button>
      </div>
    </div>
  );
}

const NUM = { fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"' } as const;

const eyebrow: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, letterSpacing: 1.6,
  textTransform: 'uppercase', color: 'var(--ink3, var(--text-ter))',
};

const iconBtnStyle: React.CSSProperties = {
  width: 44, height: 44, borderRadius: 8, border: 'none', background: 'transparent',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
};
