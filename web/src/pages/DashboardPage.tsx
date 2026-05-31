import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMeals, getProfile, deleteMeal } from '../api';
import { today, dateLabel, fmt } from '../utils/format';
import type { Meal } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import MacroBar from '../components/ui/MacroBar';
import MealChip from '../components/ui/MealChip';
import AddMealModal from '../components/AddMealModal';
import { IconPlus, IconEdit, IconTrash } from '../components/ui/Icons';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [date] = useState(today());
  const [addModal, setAddModal] = useState<{ meal?: Meal; type?: string } | null>(null);
  const qc = useQueryClient();

  const { data: meals = [] } = useQuery({ queryKey: ['meals', date], queryFn: () => getMeals(date) });
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const deleteMutation = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['meals'] }),
  });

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 200ms ease' }}>
      <div className="desktop-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sec)', letterSpacing: 1.6, textTransform: 'uppercase' }}>{t('dashboard.overview')}</div>
          <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.8 }}>{dateLabel(date)}</h1>
        </div>
        <Button variant="outline" onClick={() => setAddModal({})}>
          <IconPlus color="currentColor" size={16} /> {t('dashboard.addMeal')}
        </Button>
      </div>
      <div className="desktop-only" style={{ height: 1, background: 'var(--ink, var(--text))', marginTop: 16 }} />

      {/* Calorie card */}
      <Card className="calorie-card" style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 32 }}>
        <ProgressRing
          value={totals.kcal}
          max={limit || 2000}
          size={156} stroke={6}
          over={over}
          label={fmt(totals.kcal)}
          sublabel={limit ? `of ${limit}` : t('common.kcal')}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: 'var(--text-sec)', textTransform: 'uppercase' }}>{t('dashboard.calories')}</div>
          <div style={{ fontSize: 14, color: 'var(--text-sec)' }}>
            {limit
              ? over
                ? <><b style={{ color: 'var(--danger)' }}>{t('dashboard.kcalOver', { count: fmt(totals.kcal - limit) })}</b></>
                : <><b style={{ color: 'var(--text)' }}>{t('dashboard.kcalLeft', { count: fmt(limit - totals.kcal) })}</b></>
              : <span>{t('dashboard.noCalorieLimit')}</span>
            }
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            <MacroBar label={t('macros.protein')} value={totals.protein} goal={profile?.proteinGoal} color="var(--protein)" />
            <MacroBar label={t('macros.fat')} value={totals.fat} goal={profile?.fatGoal} color="var(--fat)" />
            <MacroBar label={t('macros.carbs')} value={totals.carbs} goal={profile?.carbsGoal} color="var(--carbs)" />
          </div>
        </div>
      </Card>

      {/* Meals */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.6, color: 'var(--text-sec)', textTransform: 'uppercase', marginBottom: 6 }}>
          {t('dashboard.meals')}
        </div>
        {meals.length === 0 && (
          <Card style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'center', opacity: 0.3 }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path d="M3 12a9 9 0 0118 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                <path d="M2 12h20M5 16h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('dashboard.noMeals')}</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 16 }}>{t('dashboard.noMealsHint')}</div>
            <Button size="sm" onClick={() => setAddModal({})}>{t('dashboard.addMeal')}</Button>
          </Card>
        )}
        {mealTypes.map(type => {
          const typeMeals = meals.filter(m => m.type === type);
          if (typeMeals.length === 0) return null;
          return (
            <MealGroup
              key={type}
              type={type}
              meals={typeMeals}
              onEdit={(meal) => setAddModal({ meal })}
              onDelete={(id) => { if (confirm(t('dashboard.deleteMeal'))) deleteMutation.mutate(id); }}
              onAdd={() => setAddModal({ type })}
            />
          );
        })}
        {meals.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {mealTypes.filter(t => !meals.some(m => m.type === t)).map(type => (
              <button key={type} onClick={() => setAddModal({ type })} style={{
                padding: '7px 14px', background: 'transparent',
                border: '1px solid var(--line2, var(--border-strong))', borderRadius: 7,
                fontSize: 13, color: 'var(--text-sec)', cursor: 'pointer', fontFamily: 'inherit',
              }}>
                + {t(`meals.${type}`)}
              </button>
            ))}
          </div>
        )}
      </div>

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

function MealGroup({ type, meals, onEdit, onDelete, onAdd }: {
  type: string; meals: Meal[];
  onEdit: (m: Meal) => void; onDelete: (id: number) => void; onAdd: () => void;
}) {
  const { t } = useTranslation();
  const typeKcal = meals.reduce((s, m) => s + m.totalKcal, 0);
  return (
    <Card style={{ overflow: 'hidden', marginBottom: 8 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MealChip type={type} size="sm" />
          <span style={{ fontSize: 12, color: 'var(--text-ter)' }}>{fmt(typeKcal)} {t('common.kcal')}</span>
        </div>
        <button onClick={onAdd} style={{ background: 'none', border: 'none', color: 'var(--brand)', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <IconPlus color="var(--brand)" size={14} /> {t('common.add')}
        </button>
      </div>
      {meals.map((meal, i) => (
        <MealRow key={meal.id} meal={meal} isLast={i === meals.length - 1}
          onEdit={() => onEdit(meal)} onDelete={() => onDelete(meal.id)} />
      ))}
    </Card>
  );
}

function MealRow({ meal, isLast, onEdit, onDelete }: { meal: Meal; isLast: boolean; onEdit: () => void; onDelete: () => void; }) {
  return (
    <div style={{
      padding: '12px 16px',
      borderBottom: isLast ? 'none' : '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 12,
      cursor: 'pointer',
    }} onClick={onEdit}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 4, fontSize: 12 }}>
          <b>{fmt(meal.totalKcal)} kcal</b>
          <span style={{ color: 'var(--ink2, var(--text-sec))' }}>P {fmt(meal.totalProtein)}g</span>
          <span style={{ color: 'var(--ink2, var(--text-sec))' }}>F {fmt(meal.totalFat)}g</span>
          <span style={{ color: 'var(--ink2, var(--text-sec))' }}>C {fmt(meal.totalCarbs)}g</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        <button onClick={(e) => { e.stopPropagation(); onEdit(); }} style={iconBtnStyle}>
          <IconEdit color="var(--text-ter)" size={16} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }} style={iconBtnStyle}>
          <IconTrash color="var(--danger)" size={16} />
        </button>
      </div>
    </div>
  );
}

const iconBtnStyle: React.CSSProperties = {
  width: 30, height: 30, borderRadius: 7, border: 'none', background: 'transparent',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
};
