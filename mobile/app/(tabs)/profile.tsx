import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile } from '../../src/api';
import { clearAuth } from '../../src/store/auth';
import { useRouter } from 'expo-router';
import { fmt, COLORS } from '../../src/utils/format';
import { IconUser } from '../../src/components/Icons';

export default function ProfileScreen() {
  const qc = useQueryClient();
  const router = useRouter();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const [calorieLimit, setCalorieLimit] = useState('');
  const [bodyWeight, setBodyWeight] = useState('');
  const [proteinPerKg, setProteinPerKg] = useState('');
  const [fatPerKg, setFatPerKg] = useState('');
  const [carbsPerKg, setCarbsPerKg] = useState('');

  useEffect(() => {
    if (profile) {
      setCalorieLimit(profile.calorieLimit != null ? String(profile.calorieLimit) : '');
      setBodyWeight(profile.bodyWeight != null ? String(profile.bodyWeight) : '');
      setProteinPerKg(profile.proteinPerKg != null ? String(profile.proteinPerKg) : '');
      setFatPerKg(profile.fatPerKg != null ? String(profile.fatPerKg) : '');
      setCarbsPerKg(profile.carbsPerKg != null ? String(profile.carbsPerKg) : '');
    }
  }, [profile]);

  const updateMut = useMutation({
    mutationFn: () => updateProfile({
      calorieLimit: calorieLimit ? Number(calorieLimit) : null,
      bodyWeight: bodyWeight ? Number(bodyWeight) : null,
      proteinPerKg: proteinPerKg ? Number(proteinPerKg) : null,
      fatPerKg: fatPerKg ? Number(fatPerKg) : null,
      carbsPerKg: carbsPerKg ? Number(carbsPerKg) : null,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['profile'] }); Alert.alert('Saved!'); },
  });

  const signOut = async () => {
    await clearAuth();
    router.replace('/auth');
  };

  const proteinGoal = bodyWeight && proteinPerKg ? Number(bodyWeight) * Number(proteinPerKg) : null;
  const fatGoal = bodyWeight && fatPerKg ? Number(bodyWeight) * Number(fatPerKg) : null;
  const carbsGoal = bodyWeight && carbsPerKg ? Number(bodyWeight) * Number(carbsPerKg) : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={s.scroll}>
      {/* User avatar */}
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <View style={s.avatar}>
          <IconUser color={COLORS.brand} size={32} />
        </View>
        <Text style={s.email}>{profile?.email}</Text>
      </View>

      {/* Calorie limit */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Daily calorie limit</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="numeric"
            placeholder="Not set" placeholderTextColor={COLORS.textTer}
            value={calorieLimit} onChangeText={setCalorieLimit} />
          <Text style={{ color: COLORS.textSec, fontSize: 14 }}>kcal</Text>
          {calorieLimit ? (
            <TouchableOpacity onPress={() => setCalorieLimit('')}>
              <Text style={{ color: COLORS.danger, fontSize: 13 }}>Clear</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Macro goals */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Macro goals</Text>
        <Text style={s.cardSub}>Set per-kg values to auto-calculate daily targets</Text>
        <TextInput style={s.input} keyboardType="numeric" placeholder="Body weight (kg)"
          placeholderTextColor={COLORS.textTer} value={bodyWeight} onChangeText={setBodyWeight} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>Protein g/kg</Text>
            <TextInput style={s.input} keyboardType="numeric" value={proteinPerKg} onChangeText={setProteinPerKg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>Fat g/kg</Text>
            <TextInput style={s.input} keyboardType="numeric" value={fatPerKg} onChangeText={setFatPerKg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>Carbs g/kg</Text>
            <TextInput style={s.input} keyboardType="numeric" value={carbsPerKg} onChangeText={setCarbsPerKg} />
          </View>
        </View>
        {proteinGoal && (
          <View style={s.goalsRow}>
            <Text style={[s.goalItem, { color: COLORS.protein }]}>P <Text style={{ fontWeight: '700' }}>{fmt(proteinGoal)}g</Text></Text>
            <Text style={[s.goalItem, { color: COLORS.fat }]}>F <Text style={{ fontWeight: '700' }}>{fmt(fatGoal || 0)}g</Text></Text>
            <Text style={[s.goalItem, { color: COLORS.carbs }]}>C <Text style={{ fontWeight: '700' }}>{fmt(carbsGoal || 0)}g</Text></Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={s.saveBtn} onPress={() => updateMut.mutate()} disabled={updateMut.isPending}>
        <Text style={s.saveBtnText}>{updateMut.isPending ? 'Saving…' : 'Save changes'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={s.signOutBtn} onPress={signOut}>
        <Text style={s.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.brandLight, alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
  },
  email: { fontSize: 14, color: COLORS.textSec, marginBottom: 4 },
  card: { backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  cardSub: { fontSize: 13, color: COLORS.textSec, marginTop: -4 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, fontSize: 15, color: COLORS.text },
  inputLabel: { fontSize: 12, color: COLORS.textSec, marginBottom: 4, fontWeight: '600' },
  goalsRow: { flexDirection: 'row', gap: 16, padding: 10, backgroundColor: COLORS.bg, borderRadius: 10 },
  goalItem: { fontSize: 13 },
  saveBtn: { backgroundColor: COLORS.brand, borderRadius: 14, padding: 14, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  signOutBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 14, alignItems: 'center' },
  signOutText: { color: COLORS.textSec, fontWeight: '600', fontSize: 15 },
});
