import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMeals, getProfile, deleteMeal } from '../../src/api';
import { today, fmt, MEAL_LABELS, COLORS } from '../../src/utils/format';
import type { Meal } from '../../src/types';
import ProgressRing from '../../src/components/ProgressRing';
import MacroBar from '../../src/components/MacroBar';
import MealChip from '../../src/components/MealChip';
import AddMealModal from '../../src/components/AddMealModal';
import { IconPlus, IconTrash, IconDish } from '../../src/components/Icons';

export default function HomeScreen() {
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
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={COLORS.brand} />}
      >
        {/* Calorie card */}
        <View style={s.card}>
          <View style={s.calorieRow}>
            <ProgressRing
              value={totals.kcal} max={limit || 2000}
              size={120} stroke={11} over={over}
              label={fmt(totals.kcal)} sublabel={limit ? `of ${limit}` : 'kcal'}
            />
            <View style={{ flex: 1, marginLeft: 20 }}>
              <Text style={s.sectionLabel}>Calories</Text>
              {limit ? (
                <Text style={{ fontSize: 13, color: over ? COLORS.danger : COLORS.textSec, marginBottom: 10 }}>
                  {over
                    ? `${fmt(totals.kcal - limit)} kcal over`
                    : `${fmt(limit - totals.kcal)} kcal left`}
                </Text>
              ) : null}
              <MacroBar label="Protein" value={totals.protein} goal={profile?.proteinGoal} color={COLORS.protein} />
              <MacroBar label="Fat"     value={totals.fat}     goal={profile?.fatGoal}     color={COLORS.fat} />
              <MacroBar label="Carbs"   value={totals.carbs}   goal={profile?.carbsGoal}   color={COLORS.carbs} />
            </View>
          </View>
        </View>

        {/* Meals */}
        {meals.length === 0 ? (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 36 }]}>
            <View style={{ opacity: 0.25, marginBottom: 12 }}>
              <IconDish color={COLORS.text} size={40} />
            </View>
            <Text style={{ fontWeight: '600', fontSize: 16, color: COLORS.text }}>No meals logged today</Text>
            <Text style={{ color: COLORS.textSec, marginTop: 4, fontSize: 14 }}>Tap + to add your first meal</Text>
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
                    <IconPlus color={COLORS.brand} size={14} />
                    <Text style={s.addMoreText}>Add</Text>
                  </TouchableOpacity>
                </View>
                {typeMeals.map((meal, i) => (
                  <MealRow
                    key={meal.id} meal={meal}
                    isLast={i === typeMeals.length - 1}
                    onEdit={() => setAddModal({ meal })}
                    onDelete={() => Alert.alert('Delete meal?', '', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => deleteMut.mutate(meal.id) },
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
            {mealTypes.filter(t => !meals.some(m => m.type === t)).map(t => (
              <TouchableOpacity key={t} style={s.quickBtn} onPress={() => setAddModal({ type: t })}>
                <Text style={s.quickBtnText}>+ {MEAL_LABELS[t]}</Text>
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
  return (
    <TouchableOpacity
      onPress={onEdit}
      style={[s.mealRow, !isLast && { borderBottomWidth: 1, borderBottomColor: COLORS.border }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={s.mealItems} numberOfLines={1}>
          {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
        </Text>
        <View style={s.macroRow}>
          <Text style={s.kcalText}>{fmt(meal.totalKcal)} kcal</Text>
          <Text style={[s.macroText, { color: COLORS.protein }]}>P {fmt(meal.totalProtein)}g</Text>
          <Text style={[s.macroText, { color: COLORS.fat }]}>F {fmt(meal.totalFat)}g</Text>
          <Text style={[s.macroText, { color: COLORS.carbs }]}>C {fmt(meal.totalCarbs)}g</Text>
        </View>
      </View>
      <TouchableOpacity onPress={onDelete} style={s.iconBtn}>
        <IconTrash color={COLORS.danger} size={17} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 110 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  calorieRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSec, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 6 },
  mealHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  addMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addMoreText: { fontSize: 13, fontWeight: '600', color: COLORS.brand },
  mealRow: { paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  mealItems: { fontSize: 14, color: COLORS.text },
  macroRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  kcalText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  macroText: { fontSize: 12 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  quickAdd: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: COLORS.borderStrong, borderStyle: 'dashed',
  },
  quickBtnText: { fontSize: 13, color: COLORS.textSec },
  fab: {
    position: 'absolute', bottom: 100, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.brand,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.brand, shadowOpacity: 0.35,
    shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
