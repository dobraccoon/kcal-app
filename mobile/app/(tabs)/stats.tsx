import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMeals, getProfile, deleteMeal } from '../../src/api';
import { today, shiftDate, dateLabel, fmt } from '../../src/utils/format';
import { useColors, type Colors } from '../../src/hooks/useColors';
import type { Meal } from '../../src/types';
import ProgressRing from '../../src/components/ProgressRing';
import MacroBar from '../../src/components/MacroBar';
import MealChip from '../../src/components/MealChip';
import AddMealModal from '../../src/components/AddMealModal';
import { IconChevLeft, IconChevRight, IconPlus, IconTrash } from '../../src/components/Icons';

export default function StatsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const s = makeStyles(c);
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
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Date navigation */}
        <View style={s.dateNav}>
          <TouchableOpacity style={s.navBtn} onPress={() => setDate(d => shiftDate(d, -1))}>
            <IconChevLeft color={c.textSec} size={18} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={s.dateText}>{dateLabel(date)}</Text>
          </View>
          <TouchableOpacity
            style={[s.navBtn, !canNext && { opacity: 0.3 }]}
            onPress={() => canNext && setDate(d => shiftDate(d, 1))}
            disabled={!canNext}
          >
            <IconChevRight color={c.textSec} size={18} />
          </TouchableOpacity>
        </View>

        {date !== todayStr && (
          <TouchableOpacity style={s.todayBtn} onPress={() => setDate(todayStr)}>
            <Text style={s.todayBtnText}>{t('common.today')}</Text>
          </TouchableOpacity>
        )}

        {/* Summary card */}
        <View style={s.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 }}>
            <ProgressRing
              value={totals.kcal} max={limit || 2000}
              size={100} stroke={9} over={over}
              label={fmt(totals.kcal)} sublabel={limit ? `of ${limit}` : t('common.kcal')}
            />
            <View style={{ flex: 1 }}>
              <MacroBar label={t('macros.protein')} value={totals.protein} goal={profile?.proteinGoal} color={c.protein} />
              <MacroBar label={t('macros.fat')}     value={totals.fat}     goal={profile?.fatGoal}     color={c.fat} />
              <MacroBar label={t('macros.carbs')}   value={totals.carbs}   goal={profile?.carbsGoal}   color={c.carbs} />
            </View>
          </View>
        </View>

        {/* Add button */}
        <TouchableOpacity style={s.addBtn} onPress={() => setAddModal({})}>
          <IconPlus color={c.brand} size={16} />
          <Text style={s.addBtnText}>{t('stats.addMeal')}</Text>
        </TouchableOpacity>

        {/* Meals */}
        {meals.length === 0 ? (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 28 }]}>
            <Text style={{ fontSize: 13, color: c.textSec }}>{t('stats.noMeals')}</Text>
          </View>
        ) : (
          ['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
            const typeMeals = meals.filter(m => m.type === type);
            if (!typeMeals.length) return null;
            return (
              <View key={type} style={s.card}>
                <View style={s.mealTypeHeader}>
                  <MealChip type={type} size="sm" />
                </View>
                {typeMeals.map((meal, i) => (
                  <TouchableOpacity
                    key={meal.id} onPress={() => setAddModal({ meal })}
                    style={[s.mealRow, i < typeMeals.length - 1 && { borderBottomWidth: 1, borderBottomColor: c.border }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={{ fontSize: 14, color: c.text }}>
                        {meal.items.map(it => `${it.name} ${it.grams}g`).join(' · ')}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: c.text }}>{fmt(meal.totalKcal)} kcal</Text>
                        <Text style={{ fontSize: 12, color: c.protein }}>P {fmt(meal.totalProtein)}g</Text>
                        <Text style={{ fontSize: 12, color: c.fat }}>F {fmt(meal.totalFat)}g</Text>
                        <Text style={{ fontSize: 12, color: c.carbs }}>C {fmt(meal.totalCarbs)}g</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={s.iconBtn}
                      onPress={() => Alert.alert(t('common.delete') + '?', '', [
                        { text: t('common.cancel'), style: 'cancel' },
                        { text: t('common.delete'), style: 'destructive', onPress: () => deleteMut.mutate(meal.id) },
                      ])}
                    >
                      <IconTrash color={c.danger} size={17} />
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

const makeStyles = (c: Colors) => StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { backgroundColor: c.card, borderRadius: 14, borderWidth: 1, borderColor: c.border, overflow: 'hidden' },
  dateNav: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  navBtn: {
    width: 36, height: 36, borderRadius: 10,
    borderWidth: 1, borderColor: c.border,
    backgroundColor: c.card, alignItems: 'center', justifyContent: 'center',
  },
  dateText: { fontSize: 18, fontWeight: '700', color: c.text },
  todayBtn: {
    alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 999, borderWidth: 1, borderColor: c.brand, marginBottom: 4,
  },
  todayBtnText: { fontSize: 13, color: c.brand, fontWeight: '600' },
  addBtn: {
    backgroundColor: c.brandLight, borderRadius: 12,
    paddingVertical: 12, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  addBtnText: { color: c.brand, fontWeight: '700', fontSize: 15 },
  mealTypeHeader: {
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: c.border,
  },
  mealRow: { paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
