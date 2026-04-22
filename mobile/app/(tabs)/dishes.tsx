import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Alert,
  StyleSheet, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getDishes, getProducts, createDish, updateDish, deleteDish } from '../../src/api';
import type { Dish } from '../../src/types';
import { fmt, COLORS } from '../../src/utils/format';
import ProdIcon from '../../src/components/ProdIcon';
import { IconPlus, IconSearch, IconEdit, IconTrash, IconClose } from '../../src/components/Icons';

interface IngRow { productId: number; productName: string; grams: number; }

export default function DishesScreen() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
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

  const openNew = () => { setDishName(''); setIngredients([]); setModal('new'); };
  const openEdit = (d: Dish) => {
    setDishName(d.name);
    setIngredients(d.ingredients.map(i => ({ productId: i.productId, productName: i.productName, grams: Number(i.grams) })));
    setModal(d);
  };
  const save = () => {
    modal === 'new' ? createMut.mutate() : typeof modal === 'object' && modal && updateMut.mutate(modal.id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Search bar */}
        <View style={s.searchBar}>
          <IconSearch color={COLORS.textTer} size={16} />
          <TextInput
            style={s.searchInput}
            placeholder={t('dishes.searchPlaceholder')}
            placeholderTextColor={COLORS.textTer}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {dishes.length === 0 && (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 36 }]}>
            <Text style={{ fontWeight: '600', fontSize: 16, color: COLORS.text }}>{t('dishes.noDishes')}</Text>
            <Text style={{ color: COLORS.textSec, marginTop: 4, fontSize: 14 }}>{t('dishes.noDishesHint')}</Text>
          </View>
        )}

        {dishes.map(d => (
          <View key={d.id} style={s.card}>
            <View style={s.dishHeader}>
              <ProdIcon name={d.name} size={40} dish />
              <View style={{ flex: 1 }}>
                <Text style={s.dishName}>{d.name}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
                  <Text style={s.dishKcal}>{fmt(d.kcalPer100)} {t('common.kcal')}/100g</Text>
                  <Text style={[s.dishMacro, { color: COLORS.protein }]}>P {fmt(d.proteinPer100)}g</Text>
                  <Text style={[s.dishMacro, { color: COLORS.fat }]}>F {fmt(d.fatPer100)}g</Text>
                  <Text style={[s.dishMacro, { color: COLORS.carbs }]}>C {fmt(d.carbsPer100)}g</Text>
                </View>
              </View>
              <TouchableOpacity style={s.iconBtn} onPress={() => openEdit(d)}>
                <IconEdit color={COLORS.textTer} size={17} />
              </TouchableOpacity>
              <TouchableOpacity
                style={s.iconBtn}
                onPress={() => Alert.alert(t('dishes.deleteDish'), '', [
                  { text: t('common.cancel'), style: 'cancel' },
                  { text: t('common.delete'), style: 'destructive', onPress: () => deleteMut.mutate(d.id) },
                ])}
              >
                <IconTrash color={COLORS.danger} size={17} />
              </TouchableOpacity>
            </View>
            <View style={s.ingRow}>
              {d.ingredients.map(ing => (
                <View key={ing.productId} style={s.ingBadge}>
                  <Text style={s.ingText}>{ing.productName} {fmt(Number(ing.grams))}g</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={openNew}>
        <IconPlus color="#fff" size={26} />
      </TouchableOpacity>

      {/* Edit/New modal */}
      {modal && (
        <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(null)}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setModal(null)} style={s.iconBtn}>
                <IconClose color={COLORS.textSec} size={18} />
              </TouchableOpacity>
              <Text style={s.modalTitle}>{modal === 'new' ? t('dishes.newDish') : t('dishes.editDish')}</Text>
              <TouchableOpacity onPress={save} disabled={!dishName || ingredients.length === 0}>
                <Text style={[s.modalSave, (!dishName || ingredients.length === 0) && { opacity: 0.4 }]}>{t('common.save')}</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody} keyboardShouldPersistTaps="handled">
              <TextInput
                style={s.nameInput}
                placeholder={t('dishes.dishName')}
                placeholderTextColor={COLORS.textTer}
                value={dishName}
                onChangeText={setDishName}
              />
              <Text style={s.sectionLabel}>{t('dishes.ingredients')}</Text>
              {ingredients.map((ing, i) => (
                <View key={i} style={s.ingEditRow}>
                  <Text style={{ flex: 1, fontSize: 14, color: COLORS.text }}>{ing.productName}</Text>
                  <TextInput
                    style={s.gramsInput}
                    keyboardType="numeric"
                    value={String(ing.grams)}
                    onChangeText={v => setIngredients(r => r.map((x, j) => j === i ? { ...x, grams: Number(v) || 0 } : x))}
                  />
                  <Text style={{ fontSize: 12, color: COLORS.textSec }}>g</Text>
                  <TouchableOpacity style={s.iconBtn} onPress={() => setIngredients(r => r.filter((_, j) => j !== i))}>
                    <IconTrash color={COLORS.danger} size={16} />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Ingredient search */}
              <View style={s.searchBar}>
                <IconSearch color={COLORS.textTer} size={16} />
                <TextInput
                  style={s.searchInput}
                  placeholder={t('dishes.addIngredient')}
                  placeholderTextColor={COLORS.textTer}
                  value={ingSearch}
                  onChangeText={setIngSearch}
                />
              </View>
              {products
                .filter(p => p.name.toLowerCase().includes(ingSearch.toLowerCase()))
                .slice(0, 10)
                .map(p => (
                  <TouchableOpacity
                    key={p.id} style={s.productRow}
                    onPress={() => {
                      setIngredients(r => [...r, { productId: p.id, productName: p.name, grams: 100 }]);
                      setIngSearch('');
                    }}
                  >
                    <ProdIcon name={p.name} size={30} />
                    <Text style={{ flex: 1, fontSize: 14, color: COLORS.text }}>{p.name}</Text>
                    <Text style={{ fontSize: 12, color: COLORS.textSec }}>{fmt(p.kcal)} {t('common.kcal')}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 90 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 12, paddingHorizontal: 12, height: 44,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  card: { backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  dishHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  dishName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  dishKcal: { fontSize: 12, color: COLORS.textSec },
  dishMacro: { fontSize: 12 },
  ingRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 14, paddingBottom: 12 },
  ingBadge: { backgroundColor: COLORS.bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  ingText: { fontSize: 12, color: COLORS.textSec },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute', bottom: 28, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.brand, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.brand, shadowOpacity: 0.35, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  modalTitle: { fontWeight: '700', fontSize: 17, color: COLORS.text },
  modalSave: { color: COLORS.brand, fontWeight: '700', fontSize: 16 },
  modalBody: { padding: 16, gap: 10 },
  nameInput: {
    backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 12, padding: 12, fontSize: 15, color: COLORS.text,
  },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSec, marginTop: 4 },
  ingEditRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  gramsInput: {
    width: 60, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 8, padding: 6, textAlign: 'center', fontSize: 14, color: COLORS.text,
  },
  productRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
});
