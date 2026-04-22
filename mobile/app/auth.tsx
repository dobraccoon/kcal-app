import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { login, register } from '../src/api';
import { saveAuth } from '../src/store/auth';
import { COLORS } from '../src/utils/format';

export default function AuthScreen() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => mode === 'login' ? login(email, password) : register(email, password),
    onSuccess: async (data) => {
      await saveAuth(data.token, data.user);
      router.replace('/');
    },
    onError: (err: any) => {
      Alert.alert(t('common.delete'), err.response?.data?.error || t('auth.error'));
    },
  });

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.logoRow}>
          <View style={s.logoIcon}><Text style={s.logoLetter}>K</Text></View>
          <View>
            <Text style={s.logoTitle}>KCal</Text>
            <Text style={s.logoSub}>{t('auth.subtitle')}</Text>
          </View>
        </View>

        <View style={s.tabs}>
          {(['login', 'register'] as const).map(m => (
            <TouchableOpacity key={m} onPress={() => setMode(m)} style={[s.tab, mode === m && s.tabActive]}>
              <Text style={[s.tabText, mode === m && s.tabTextActive]}>
                {m === 'login' ? t('auth.signIn') : t('auth.signUp')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput style={s.input} placeholder={t('auth.email')} placeholderTextColor={COLORS.textTer}
          value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
        />
        <TextInput style={s.input} placeholder={mode === 'register' ? t('auth.passwordHint') : t('auth.password')}
          placeholderTextColor={COLORS.textTer}
          value={password} onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[s.btn, mutation.isPending && s.btnDisabled]}
          onPress={() => mutation.mutate()}
          disabled={mutation.isPending || !email || !password}
        >
          {mutation.isPending
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnText}>{mode === 'login' ? t('auth.signIn') : t('auth.createAccount')}</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 40 },
  logoIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: COLORS.brand, alignItems: 'center', justifyContent: 'center' },
  logoLetter: { color: '#fff', fontSize: 24, fontWeight: '700' },
  logoTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  logoSub: { fontSize: 14, color: COLORS.textSec },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  tabActive: { backgroundColor: COLORS.brandLight, borderColor: COLORS.brand },
  tabText: { fontSize: 15, fontWeight: '600', color: COLORS.textSec },
  tabTextActive: { color: COLORS.brand },
  input: {
    backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, padding: 14, fontSize: 15, color: COLORS.text, marginBottom: 12,
  },
  btn: { backgroundColor: COLORS.brand, borderRadius: 10, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
