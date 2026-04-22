import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import * as SecureStore from 'expo-secure-store';
import { getProfile, updateProfile } from '../../src/api';
import { clearAuth } from '../../src/store/auth';
import { useRouter } from 'expo-router';
import { fmt, COLORS } from '../../src/utils/format';
import { IconUser } from '../../src/components/Icons';

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const router = useRouter();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const [calorieLimit, setCalorieLimit] = useState('');
  const [bodyWeight, setBodyWeight] = useState('');
  const [proteinPerKg, setProteinPerKg] = useState('');
  const [fatPerKg, setFatPerKg] = useState('');
  const [carbsPerKg, setCarbsPerKg] = useState('');
  const [language, setLanguage] = useState(i18n.language);

  useEffect(() => {
    if (profile) {
      setCalorieLimit(profile.calorieLimit != null ? String(profile.calorieLimit) : '');
      setBodyWeight(profile.bodyWeight != null ? String(profile.bodyWeight) : '');
      setProteinPerKg(profile.proteinPerKg != null ? String(profile.proteinPerKg) : '');
      setFatPerKg(profile.fatPerKg != null ? String(profile.fatPerKg) : '');
      setCarbsPerKg(profile.carbsPerKg != null ? String(profile.carbsPerKg) : '');
      if (profile.language) {
        setLanguage(profile.language);
        if (i18n.language !== profile.language) {
          i18n.changeLanguage(profile.language);
          SecureStore.setItemAsync('kcal_lang', profile.language);
        }
      }
    }
  }, [profile]);

  const changeLanguage = async (lang: string) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    await SecureStore.setItemAsync('kcal_lang', lang);
  };

  const updateMut = useMutation({
    mutationFn: () => updateProfile({
      calorieLimit: calorieLimit ? Number(calorieLimit) : null,
      bodyWeight: bodyWeight ? Number(bodyWeight) : null,
      proteinPerKg: proteinPerKg ? Number(proteinPerKg) : null,
      fatPerKg: fatPerKg ? Number(fatPerKg) : null,
      carbsPerKg: carbsPerKg ? Number(carbsPerKg) : null,
      language,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['profile'] }); Alert.alert(t('common.save') + '!'); },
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

      {/* Language */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.language')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[{ code: 'en', label: t('profile.languageEn') }, { code: 'ru', label: t('profile.languageRu') }].map(l => (
            <TouchableOpacity key={l.code} onPress={() => changeLanguage(l.code)} style={[s.langBtn, language === l.code && s.langBtnActive]}>
              <Text style={[s.langText, language === l.code && s.langTextActive]}>{l.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Calorie limit */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.dailyCalorieLimit')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="numeric"
            placeholder={t('profile.notSet')} placeholderTextColor={COLORS.textTer}
            value={calorieLimit} onChangeText={setCalorieLimit} />
          <Text style={{ color: COLORS.textSec, fontSize: 14 }}>{t('common.kcal')}</Text>
          {calorieLimit ? (
            <TouchableOpacity onPress={() => setCalorieLimit('')}>
              <Text style={{ color: COLORS.danger, fontSize: 13 }}>{t('common.clear')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Macro goals */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.macroGoals')}</Text>
        <Text style={s.cardSub}>{t('profile.macroGoalsHint')}</Text>
        <TextInput style={s.input} keyboardType="numeric" placeholder={t('profile.bodyWeight')}
          placeholderTextColor={COLORS.textTer} value={bodyWeight} onChangeText={setBodyWeight} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>{t('profile.proteinPerKg')}</Text>
            <TextInput style={s.input} keyboardType="numeric" value={proteinPerKg} onChangeText={setProteinPerKg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>{t('profile.fatPerKg')}</Text>
            <TextInput style={s.input} keyboardType="numeric" value={fatPerKg} onChangeText={setFatPerKg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.inputLabel}>{t('profile.carbsPerKg')}</Text>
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
        <Text style={s.saveBtnText}>{updateMut.isPending ? t('common.saving') : t('profile.saveChanges')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={s.signOutBtn} onPress={signOut}>
        <Text style={s.signOutText}>{t('nav.signOut')}</Text>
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
  langBtn: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.card,
  },
  langBtnActive: { backgroundColor: COLORS.brandLight, borderColor: COLORS.brand },
  langText: { fontSize: 14, fontWeight: '600', color: COLORS.textSec },
  langTextActive: { color: COLORS.brand },
  goalsRow: { flexDirection: 'row', gap: 16, padding: 10, backgroundColor: COLORS.bg, borderRadius: 10 },
  goalItem: { fontSize: 13 },
  saveBtn: { backgroundColor: COLORS.brand, borderRadius: 14, padding: 14, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  signOutBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 14, alignItems: 'center' },
  signOutText: { color: COLORS.textSec, fontWeight: '600', fontSize: 15 },
});
