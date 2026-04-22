import { useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getProducts, getDishes, createMeal, updateMeal } from '../api';
import type { Meal, SearchItem } from '../types';
import { fmt } from '../utils/format';
import { useColors, type Colors } from '../hooks/useColors';
import { IconSearch, IconTrash } from './Icons';
import ProdIcon from './ProdIcon';
import MealChip from './MealChip';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

interface ItemRow { key: string; item: SearchItem; grams: number; }

interface Props {
  initialMeal?: Meal; initialType?: string; defaultDate: string;
  onClose: () => void; onSaved: () => void;
}

export default function AddMealModal({ initialMeal, initialType, defaultDate, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const c = useColors();
  const s = makeStyles(c);
  const [type, setType] = useState(initialMeal?.type || initialType || 'breakfast');
  const [rows, setRows] = useState<ItemRow[]>(() =>
    initialMeal ? initialMeal.items.map(it => ({
      key: String(it.id),
      item: { id: it.referenceId, kind: it.kind, name: it.name, kcalPer100: it.kcalPer100, proteinPer100: it.proteinPer100, fatPer100: it.fatPer100, carbsPer100: it.carbsPer100 },
      grams: it.grams,
    })) : []
  );
  const [search, setSearch] = useState('');

  const { data: products = [] } = useQuery({ queryKey: ['products', search], queryFn: () => getProducts(search) });
  const { data: dishes = [] } = useQuery({ queryKey: ['dishes', search], queryFn: () => getDishes(search) });

  const searchItems: SearchItem[] = [
    ...products.map(p => ({ id: p.id, kind: 'product' as const, name: p.name, kcalPer100: p.kcal, proteinPer100: p.protein, fatPer100: p.fat, carbsPer100: p.carbs })),
    ...dishes.map(d => ({ id: d.id, kind: 'dish' as const, name: d.name, kcalPer100: d.kcalPer100, proteinPer100: d.proteinPer100, fatPer100: d.fatPer100, carbsPer100: d.carbsPer100 })),
  ].filter(it => !search || it.name.toLowerCase().includes(search.toLowerCase()));

  const save = useMutation({
    mutationFn: () => {
      const items = rows.map(r => ({ kind: r.item.kind, referenceId: r.item.id, grams: r.grams }));
      return initialMeal
        ? updateMeal(initialMeal.id, { date: defaultDate, type, items })
        : createMeal({ date: defaultDate, type, items });
    },
    onSuccess: onSaved,
  });

  const totals = rows.reduce((a, r) => {
    const f = r.grams / 100;
    return { kcal: a.kcal + r.item.kcalPer100 * f, protein: a.protein + r.item.proteinPer100 * f, fat: a.fat + r.item.fatPer100 * f, carbs: a.carbs + r.item.carbsPer100 * f };
  }, { kcal: 0, protein: 0, fat: 0, carbs: 0 });

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={s.header}>
          <TouchableOpacity onPress={onClose}><Text style={s.cancel}>{t('common.cancel')}</Text></TouchableOpacity>
          <Text style={s.title}>{initialMeal ? t('meals.editMeal') : t('meals.newMeal')}</Text>
          <TouchableOpacity onPress={() => save.mutate()} disabled={rows.length === 0 || save.isPending}>
            <Text style={[s.saveBtn, rows.length === 0 && { opacity: 0.4 }]}>
              {save.isPending ? t('common.saving') : t('common.save')}
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          {/* Type selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {MEAL_TYPES.map(mt => (
              <TouchableOpacity key={mt} onPress={() => setType(mt)}
                style={[s.typeChip, type === mt && { borderColor: c.brand }]}
              >
                <MealChip type={mt} size="sm" />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Rows */}
          {rows.map((row, i) => (
            <View key={row.key} style={s.rowItem}>
              <ProdIcon name={row.item.name} size={32} dish={row.item.kind === 'dish'} />
              <View style={{ flex: 1 }}>
                <Text style={s.rowName}>{row.item.name}</Text>
                <Text style={s.rowMacro}>{fmt(row.item.kcalPer100 * row.grams / 100)} {t('common.kcal')}</Text>
              </View>
              <TextInput
                style={s.gramsInput}
                keyboardType="numeric"
                value={String(row.grams)}
                onChangeText={v => setRows(r => r.map((x, j) => j === i ? { ...x, grams: Number(v) || 0 } : x))}
              />
              <Text style={s.gLabel}>g</Text>
              <TouchableOpacity style={s.removeBtn} onPress={() => setRows(r => r.filter((_, j) => j !== i))}>
                <IconTrash color={c.danger} size={16} />
              </TouchableOpacity>
            </View>
          ))}

          {/* Search */}
          <View style={s.searchBar}>
            <IconSearch color={c.textTer} size={16} />
            <TextInput
              style={s.searchInput}
              placeholder={t('meals.searchPlaceholder')}
              placeholderTextColor={c.textTer}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          {searchItems.slice(0, 20).map(item => (
            <TouchableOpacity key={`${item.kind}-${item.id}`} style={s.searchItem}
              onPress={() => { setRows(r => [...r, { key: `${item.kind}-${item.id}-${Date.now()}`, item, grams: 100 }]); setSearch(''); }}
            >
              <ProdIcon name={item.name} size={32} dish={item.kind === 'dish'} />
              <View style={{ flex: 1 }}>
                <Text style={s.searchItemName}>{item.name}</Text>
                <Text style={s.searchItemMacro}>{fmt(item.kcalPer100)} {t('common.kcal')}/100g</Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Totals */}
          {rows.length > 0 && (
            <View style={s.totals}>
              <Text style={s.totalText}>{fmt(totals.kcal)} {t('common.kcal')}</Text>
              <Text style={[s.totalText, { color: c.protein }]}>P {fmt(totals.protein)}g</Text>
              <Text style={[s.totalText, { color: c.fat }]}>F {fmt(totals.fat)}g</Text>
              <Text style={[s.totalText, { color: c.carbs }]}>C {fmt(totals.carbs)}g</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: c.border, backgroundColor: c.card },
  cancel: { fontSize: 16, color: c.textSec },
  title: { fontSize: 17, fontWeight: '700', color: c.text },
  saveBtn: { fontSize: 16, fontWeight: '700', color: c.brand },
  body: { padding: 16, gap: 8 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: c.border, marginRight: 8, backgroundColor: c.card },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.border },
  rowName: { fontSize: 14, fontWeight: '500', color: c.text },
  rowMacro: { fontSize: 12, color: c.textSec },
  gramsInput: { width: 60, borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 6, textAlign: 'center', fontSize: 14, color: c.text },
  gLabel: { fontSize: 13, color: c.textSec },
  removeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8,
    backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    borderRadius: 12, paddingHorizontal: 12, height: 44,
  },
  searchInput: { flex: 1, fontSize: 15, color: c.text },
  searchItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderBottomWidth: 1, borderBottomColor: c.border },
  searchItemName: { fontSize: 14, color: c.text },
  searchItemMacro: { fontSize: 12, color: c.textSec },
  totals: { flexDirection: 'row', gap: 16, padding: 12, backgroundColor: c.bg, borderRadius: 10, marginTop: 8 },
  totalText: { fontSize: 13, fontWeight: '700', color: c.text },
});
