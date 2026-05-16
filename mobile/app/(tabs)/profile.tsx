import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import * as SecureStore from 'expo-secure-store';
import { getProfile, updateProfile } from '../../src/api';
import { clearAuth } from '../../src/store/auth';
import { useTheme, type ThemeMode } from '../../src/store/theme';
import { useRouter } from 'expo-router';
import { fmt } from '../../src/utils/format';
import { useColors, type Colors } from '../../src/hooks/useColors';
import { IconUser } from '../../src/components/Icons';

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const s = makeStyles(c);
  const { mode: themeMode, setTheme } = useTheme();
  const qc = useQueryClient();
  const router = useRouter();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const [calorieLimit, setCalorieLimit] = useState('');
  const [leanBodyMass, setLeanBodyMass] = useState('');
  const [proteinPerKg, setProteinPerKg] = useState('');
  const [fatPerKg, setFatPerKg] = useState('');
  const [carbsPerKg, setCarbsPerKg] = useState('');
  const [language, setLanguage] = useState(i18n.language);

  useEffect(() => {
    if (profile) {
      setCalorieLimit(profile.calorieLimit != null ? String(profile.calorieLimit) : '');
      setLeanBodyMass(profile.leanBodyMass != null ? String(profile.leanBodyMass) : '');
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
      leanBodyMass: leanBodyMass ? Number(leanBodyMass) : null,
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

  const proteinGoal = leanBodyMass && proteinPerKg ? Number(leanBodyMass) * Number(proteinPerKg) : null;
  const fatGoal = leanBodyMass && fatPerKg ? Number(leanBodyMass) * Number(fatPerKg) : null;
  const carbsGoal = leanBodyMass && carbsPerKg ? Number(leanBodyMass) * Number(carbsPerKg) : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={s.scroll}>
      {/* User avatar */}
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <View style={s.avatar}>
          <IconUser color={c.brand} size={32} />
        </View>
        <Text style={s.email}>{profile?.email}</Text>
      </View>

      {/* Language */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.language')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[{ code: 'en', label: t('profile.languageEn') }, { code: 'ru', label: t('profile.languageRu') }].map(l => (
            <TouchableOpacity key={l.code} onPress={() => changeLanguage(l.code)} style={[s.toggleBtn, language === l.code && s.toggleBtnActive]}>
              <Text style={[s.toggleText, language === l.code && s.toggleTextActive]}>{l.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Theme */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.theme')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([
            { value: 'light' as ThemeMode, label: t('profile.themeLight') },
            { value: 'dark' as ThemeMode, label: t('profile.themeDark') },
            { value: 'system' as ThemeMode, label: t('profile.themeSystem') },
          ]).map(opt => (
            <TouchableOpacity key={opt.value} onPress={() => setTheme(opt.value)} style={[s.toggleBtn, themeMode === opt.value && s.toggleBtnActive]}>
              <Text style={[s.toggleText, themeMode === opt.value && s.toggleTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Calorie limit */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.dailyCalorieLimit')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="numeric"
            placeholder={t('profile.notSet')} placeholderTextColor={c.textTer}
            value={calorieLimit} onChangeText={setCalorieLimit} />
          <Text style={{ color: c.textSec, fontSize: 14 }}>{t('common.kcal')}</Text>
          {calorieLimit ? (
            <TouchableOpacity onPress={() => setCalorieLimit('')}>
              <Text style={{ color: c.danger, fontSize: 13 }}>{t('common.clear')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Macro goals */}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t('profile.macroGoals')}</Text>
        <Text style={s.cardSub}>{t('profile.macroGoalsHint')}</Text>
        <TextInput style={s.input} keyboardType="numeric" placeholder={t('profile.leanBodyMass')}
          placeholderTextColor={c.textTer} value={leanBodyMass} onChangeText={setLeanBodyMass} />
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
            <Text style={[s.goalItem, { color: c.protein }]}>P <Text style={{ fontWeight: '700' }}>{fmt(proteinGoal)}g</Text></Text>
            <Text style={[s.goalItem, { color: c.fat }]}>F <Text style={{ fontWeight: '700' }}>{fmt(fatGoal || 0)}g</Text></Text>
            <Text style={[s.goalItem, { color: c.carbs }]}>C <Text style={{ fontWeight: '700' }}>{fmt(carbsGoal || 0)}g</Text></Text>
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

const makeStyles = (c: Colors) => StyleSheet.create({
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: c.brandLight, alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
  },
  email: { fontSize: 14, color: c.textSec, marginBottom: 4 },
  card: { backgroundColor: c.card, borderRadius: 14, borderWidth: 1, borderColor: c.border, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: c.text },
  cardSub: { fontSize: 13, color: c.textSec, marginTop: -4 },
  input: { backgroundColor: c.bg, borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 12, fontSize: 15, color: c.text },
  inputLabel: { fontSize: 12, color: c.textSec, marginBottom: 4, fontWeight: '600' },
  toggleBtn: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1, borderColor: c.border, backgroundColor: c.card,
  },
  toggleBtnActive: { backgroundColor: c.brandLight, borderColor: c.brand },
  toggleText: { fontSize: 14, fontWeight: '600', color: c.textSec },
  toggleTextActive: { color: c.brand },
  goalsRow: { flexDirection: 'row', gap: 16, padding: 10, backgroundColor: c.bg, borderRadius: 10 },
  goalItem: { fontSize: 13 },
  saveBtn: { backgroundColor: c.brand, borderRadius: 14, padding: 14, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  signOutBtn: { borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 14, alignItems: 'center' },
  signOutText: { color: c.textSec, fontWeight: '600', fontSize: 15 },
});
