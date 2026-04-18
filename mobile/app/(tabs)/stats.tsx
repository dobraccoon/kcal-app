import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMeals, getProfile, deleteMeal } from '../../src/api';
import { today, shiftDate, dateLabel, fmt, MEAL_LABELS, COLORS } from '../../src/utils/format';
import type { Meal } from '../../src/types';
import ProgressRing from '../../src/components/ProgressRing';
import MacroBar from '../../src/components/MacroBar';
import AddMealModal from '../../src/components/AddMealModal';

export default function StatsScreen() {
  const [date, setDate] = useState(today());
  const [addModal, setAddModal] = useState<{ meal?: Meal; type?: string } | null>(null);
  const qc = useQueryClient();

  const { data: meals = [] } = useQuery({ queryKey: ['meals', date], queryFn: () => getMeals(date) });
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
  const todayStr = today();
  const canNext = date < todayStr;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Date navigation */}
        <View style={s.dateNav}>
          <TouchableOpacity style={s.navBtn} onPress={() => setDate(d => shiftDate(d, -1))}>
            <Text style={s.navBtnText}>‹</Text>
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={s.dateLabel}>{dateLabel(date)}</Text>
          </View>
          <TouchableOpacity style={[s.navBtn, !canNext && { opacity: 0.3 }]}
            onPress={() => canNext && setDate(d => shiftDate(d, 1))} disabled={!canNext}>
            <Text style={s.navBtnText}>›</Text>
          </TouchableOpacity>
        </View>
        {date !== todayStr && (
          <TouchableOpacity style={s.todayBtn} onPress={() => setDate(todayStr)}>
            <Text style={s.todayBtnText}>Today</Text>
          </TouchableOpacity>
        )}

        {/* Summary card */}
        <View style={s.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <ProgressRing value={totals.kcal} max={limit || 2000} size={100} stroke={9}
              over={over} label={fmt(totals.kcal)} sublabel={limit ? `of ${limit}` : 'kcal'} />
            <View style={{ flex: 1 }}>
              <MacroBar label="Protein" value={totals.protein} goal={profile?.proteinGoal} color={COLORS.protein} />
              <MacroBar label="Fat" value={totals.fat} goal={profile?.fatGoal} color={COLORS.fat} />
              <MacroBar label="Carbs" value={totals.carbs} goal={profile?.carbsGoal} color={COLORS.carbs} />
            </View>
          </View>
        </View>

        {/* Add button */}
        <TouchableOpacity style={s.addBtn} onPress={() => setAddModal({})}>
          <Text style={s.addBtnText}>+ Add meal</Text>
        </TouchableOpacity>

        {/* Meals */}
        {meals.length === 0 ? (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 28 }]}>
            <Text style={{ fontSize: 13, color: COLORS.textSec }}>No meals logged for this day</Text>
          </View>
        ) : (
          ['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
            const typeMeals = meals.filter(m => m.type === type);
            if (!typeMeals.length) return null;
            return (
              <View key={type} style={s.card}>
                <Text style={s.mealType}>{MEAL_LABELS[type]}</Text>
                {typeMeals.map((meal, i) => (
                  <TouchableOpacity key={meal.id} onPress={() => setAddModal({ meal })}
                    style={[s.mealRow, i < typeMeals.length - 1 && { borderBottomWidth: 1, borderBottomColor: COLORS.border }]}>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={{ fontSize: 14 }}>
                        {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700' }}>{fmt(meal.totalKcal)} kcal</Text>
                        <Text style={{ fontSize: 12, color: COLORS.protein }}>P {fmt(meal.totalProtein)}g</Text>
                        <Text style={{ fontSize: 12, color: COLORS.fat }}>F {fmt(meal.totalFat)}g</Text>
                        <Text style={{ fontSize: 12, color: COLORS.carbs }}>C {fmt(meal.totalCarbs)}g</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => Alert.alert('Delete?', '', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => deleteMut.mutate(meal.id) },
                    ])}>
                      <Text style={{ fontSize: 18, color: COLORS.danger }}>🗑</Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            );
          })
        )}
      </ScrollView>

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

const s = StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 16 },
  dateNav: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  navBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center' },
  navBtnText: { fontSize: 20, color: COLORS.text },
  dateLabel: { fontSize: 18, fontWeight: '700' },
  todayBtn: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: COLORS.brand, marginBottom: 8 },
  todayBtnText: { fontSize: 13, color: COLORS.brand, fontWeight: '600' },
  addBtn: { backgroundColor: COLORS.brandLight, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  addBtnText: { color: COLORS.brand, fontWeight: '700', fontSize: 15 },
  mealType: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  mealRow: { paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
