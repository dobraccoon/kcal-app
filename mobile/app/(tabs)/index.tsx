import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMeals, getProfile, deleteMeal } from '../../src/api';
import { today, fmt } from '../../src/utils/format';
import { useColors, type Colors } from '../../src/hooks/useColors';
import type { Meal } from '../../src/types';
import ProgressRing from '../../src/components/ProgressRing';
import MacroBar from '../../src/components/MacroBar';
import MealChip from '../../src/components/MealChip';
import AddMealModal from '../../src/components/AddMealModal';
import { IconPlus, IconTrash, IconDish } from '../../src/components/Icons';

export default function HomeScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const s = makeStyles(c);
  const date = today();
  const [addModal, setAddModal] = useState<{ meal?: Meal; type?: string } | null>(null);
  const qc = useQueryClient();

  const { data: meals = [], isFetching, refetch } = useQuery({
    queryKey: ['meals', date],
    queryFn: () => getMeals(date),
  });
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const deleteMut = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['meals'] }),
  });

  const totals = meals.reduce((a, m) => ({
    kcal: a.kcal + m.totalKcal, protein: a.protein + m.totalProtein,
    fat: a.fat + m.totalFat, carbs: a.carbs + m.totalCarbs,
  }), { kcal: 0, protein: 0, fat: 0, carbs: 0 });

  const limit = profile?.calorieLimit;
  const over = limit ? totals.kcal > limit : false;
  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={c.brand} />}
      >
        {/* Calorie card */}
        <View style={s.card}>
          <View style={s.calorieRow}>
            <ProgressRing
              value={totals.kcal} max={limit || 2000}
              size={120} stroke={11} over={over}
              label={fmt(totals.kcal)} sublabel={limit ? `of ${limit}` : t('common.kcal')}
            />
            <View style={{ flex: 1, marginLeft: 20 }}>
              <Text style={s.sectionLabel}>{t('dashboard.calories')}</Text>
              {limit ? (
                <Text style={{ fontSize: 13, color: over ? c.danger : c.textSec, marginBottom: 10 }}>
                  {over
                    ? t('dashboard.kcalOver', { count: fmt(totals.kcal - limit) })
                    : t('dashboard.kcalLeft', { count: fmt(limit - totals.kcal) })}
                </Text>
              ) : null}
              <MacroBar label={t('macros.protein')} value={totals.protein} goal={profile?.proteinGoal} color={c.protein} />
              <MacroBar label={t('macros.fat')}     value={totals.fat}     goal={profile?.fatGoal}     color={c.fat} />
              <MacroBar label={t('macros.carbs')}   value={totals.carbs}   goal={profile?.carbsGoal}   color={c.carbs} />
            </View>
          </View>
        </View>

        {/* Meals */}
        {meals.length === 0 ? (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 36 }]}>
            <View style={{ opacity: 0.25, marginBottom: 12 }}>
              <IconDish color={c.text} size={40} />
            </View>
            <Text style={{ fontWeight: '600', fontSize: 16, color: c.text }}>{t('dashboard.noMeals')}</Text>
            <Text style={{ color: c.textSec, marginTop: 4, fontSize: 14 }}>{t('dashboard.noMealsHint')}</Text>
          </View>
        ) : (
          mealTypes.map(type => {
            const typeMeals = meals.filter(m => m.type === type);
            if (!typeMeals.length) return null;
            return (
              <View key={type} style={s.card}>
                <View style={s.mealHeader}>
                  <MealChip type={type} size="sm" />
                  <TouchableOpacity onPress={() => setAddModal({ type })} style={s.addMoreBtn}>
                    <IconPlus color={c.brand} size={14} />
                    <Text style={s.addMoreText}>{t('common.add')}</Text>
                  </TouchableOpacity>
                </View>
                {typeMeals.map((meal, i) => (
                  <MealRow
                    key={meal.id} meal={meal}
                    isLast={i === typeMeals.length - 1}
                    onEdit={() => setAddModal({ meal })}
                    onDelete={() => Alert.alert(t('dashboard.deleteMeal'), '', [
                      { text: t('common.cancel'), style: 'cancel' },
                      { text: t('common.delete'), style: 'destructive', onPress: () => deleteMut.mutate(meal.id) },
                    ])}
                  />
                ))}
              </View>
            );
          })
        )}

        {/* Quick-add remaining types */}
        {meals.length > 0 && (
          <View style={s.quickAdd}>
            {mealTypes.filter(tp => !meals.some(m => m.type === tp)).map(tp => (
              <TouchableOpacity key={tp} style={s.quickBtn} onPress={() => setAddModal({ type: tp })}>
                <Text style={s.quickBtnText}>+ {t(`meals.${tp}`)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={() => setAddModal({})}>
        <IconPlus color="#fff" size={26} />
      </TouchableOpacity>

      {addModal && (
        <AddMealModal
          initialMeal={addModal.meal}
          initialType={addModal.type}
          defaultDate={date}
          onClose={() => setAddModal(null)}
          onSaved={() => { setAddModal(null); qc.invalidateQueries({ queryKey: ['meals'] }); }}
        />
      )}
    </View>
  );
}

function MealRow({ meal, isLast, onEdit, onDelete }: {
  meal: Meal; isLast: boolean; onEdit: () => void; onDelete: () => void;
}) {
  const c = useColors();
  const s = makeStyles(c);
  return (
    <TouchableOpacity
      onPress={onEdit}
      style={[s.mealRow, !isLast && { borderBottomWidth: 1, borderBottomColor: c.border }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={s.mealItems} numberOfLines={1}>
          {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
        </Text>
        <View style={s.macroRow}>
          <Text style={s.kcalText}>{fmt(meal.totalKcal)} kcal</Text>
          <Text style={[s.macroText, { color: c.protein }]}>P {fmt(meal.totalProtein)}g</Text>
          <Text style={[s.macroText, { color: c.fat }]}>F {fmt(meal.totalFat)}g</Text>
          <Text style={[s.macroText, { color: c.carbs }]}>C {fmt(meal.totalCarbs)}g</Text>
        </View>
      </View>
      <TouchableOpacity onPress={onDelete} style={s.iconBtn}>
        <IconTrash color={c.danger} size={17} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 110 },
  card: {
    backgroundColor: c.card, borderRadius: 14,
    borderWidth: 1, borderColor: c.border, overflow: 'hidden',
  },
  calorieRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: c.textSec, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 6 },
  mealHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: c.border,
  },
  addMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addMoreText: { fontSize: 13, fontWeight: '600', color: c.brand },
  mealRow: { paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  mealItems: { fontSize: 14, color: c.text },
  macroRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  kcalText: { fontSize: 12, fontWeight: '700', color: c.text },
  macroText: { fontSize: 12 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  quickAdd: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: c.borderStrong, borderStyle: 'dashed',
  },
  quickBtnText: { fontSize: 13, color: c.textSec },
  fab: {
    position: 'absolute', bottom: 100, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: c.brand,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: c.brand, shadowOpacity: 0.35,
    shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
