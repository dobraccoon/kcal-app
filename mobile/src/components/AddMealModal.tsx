import { useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, FlatList, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getProducts, getDishes, createMeal, updateMeal } from '../api';
import type { Meal, SearchItem } from '../types';
import { fmt, COLORS, MEAL_LABELS } from '../utils/format';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

interface ItemRow { key: string; item: SearchItem; grams: number; }

interface Props {
  initialMeal?: Meal; initialType?: string; defaultDate: string;
  onClose: () => void; onSaved: () => void;
}

export default function AddMealModal({ initialMeal, initialType, defaultDate, onClose, onSaved }: Props) {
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
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={s.header}>
          <TouchableOpacity onPress={onClose}><Text style={s.cancel}>Cancel</Text></TouchableOpacity>
          <Text style={s.title}>{initialMeal ? 'Edit meal' : 'New meal'}</Text>
          <TouchableOpacity onPress={() => save.mutate()} disabled={rows.length === 0 || save.isPending}>
            <Text style={[s.saveBtn, rows.length === 0 && { opacity: 0.4 }]}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          {/* Type selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {MEAL_TYPES.map(t => (
              <TouchableOpacity key={t} onPress={() => setType(t)} style={[s.typeChip, type === t && s.typeChipActive]}>
                <Text style={[s.typeChipText, type === t && s.typeChipTextActive]}>{MEAL_LABELS[t]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Rows */}
          {rows.map((row, i) => (
            <View key={row.key} style={s.rowItem}>
              <View style={{ flex: 1 }}>
                <Text style={s.rowName}>{row.item.name}</Text>
                <Text style={s.rowMacro}>{fmt(row.item.kcalPer100 * row.grams / 100)} kcal</Text>
              </View>
              <TextInput
                style={s.gramsInput}
                keyboardType="numeric"
                value={String(row.grams)}
                onChangeText={v => setRows(r => r.map((x, j) => j === i ? { ...x, grams: Number(v) || 0 } : x))}
              />
              <Text style={s.gLabel}>g</Text>
              <TouchableOpacity onPress={() => setRows(r => r.filter((_, j) => j !== i))}>
                <Text style={s.removeBtn}>×</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Search */}
          <TextInput
            style={s.searchInput}
            placeholder="Search products & dishes…"
            placeholderTextColor={COLORS.textTer}
            value={search}
            onChangeText={setSearch}
          />
          {searchItems.slice(0, 20).map(item => (
            <TouchableOpacity key={`${item.kind}-${item.id}`} style={s.searchItem}
              onPress={() => { setRows(r => [...r, { key: `${item.kind}-${item.id}-${Date.now()}`, item, grams: 100 }]); setSearch(''); }}
            >
              <View style={[s.kindBadge, { backgroundColor: item.kind === 'dish' ? '#e0f2fe' : '#f3f4f6' }]}>
                <Text style={[s.kindText, { color: item.kind === 'dish' ? '#0369a1' : COLORS.textSec }]}>
                  {item.kind === 'dish' ? 'D' : 'P'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.searchItemName}>{item.name}</Text>
                <Text style={s.searchItemMacro}>{fmt(item.kcalPer100)} kcal/100g</Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Totals */}
          {rows.length > 0 && (
            <View style={s.totals}>
              <Text style={s.totalText}>{fmt(totals.kcal)} kcal</Text>
              <Text style={[s.totalText, { color: COLORS.protein }]}>P {fmt(totals.protein)}g</Text>
              <Text style={[s.totalText, { color: COLORS.fat }]}>F {fmt(totals.fat)}g</Text>
              <Text style={[s.totalText, { color: COLORS.carbs }]}>C {fmt(totals.carbs)}g</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.card },
  cancel: { fontSize: 16, color: COLORS.textSec },
  title: { fontSize: 17, fontWeight: '700' },
  saveBtn: { fontSize: 16, fontWeight: '700', color: COLORS.brand },
  body: { padding: 16, gap: 8 },
  typeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, marginRight: 8, backgroundColor: COLORS.card },
  typeChipActive: { backgroundColor: COLORS.brandLight, borderColor: COLORS.brand },
  typeChipText: { fontSize: 14, fontWeight: '600', color: COLORS.textSec },
  typeChipTextActive: { color: COLORS.brand },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowName: { fontSize: 14, fontWeight: '500', color: COLORS.text },
  rowMacro: { fontSize: 12, color: COLORS.textSec },
  gramsInput: { width: 60, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 6, textAlign: 'center', fontSize: 14 },
  gLabel: { fontSize: 13, color: COLORS.textSec },
  removeBtn: { fontSize: 22, color: COLORS.danger, padding: 4 },
  searchInput: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, fontSize: 15, color: COLORS.text, marginTop: 8 },
  searchItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  kindBadge: { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  kindText: { fontSize: 12, fontWeight: '700' },
  searchItemName: { fontSize: 14, color: COLORS.text },
  searchItemMacro: { fontSize: 12, color: COLORS.textSec },
  totals: { flexDirection: 'row', gap: 16, padding: 12, backgroundColor: COLORS.bg, borderRadius: 10, marginTop: 8 },
  totalText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
});
