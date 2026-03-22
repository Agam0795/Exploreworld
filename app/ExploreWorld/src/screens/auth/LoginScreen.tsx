import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { signIn } from '../../services/firebase/auth';
import { useAppDispatch } from '../../store/hooks';
import { setError } from '../../store/slices/authSlice';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const LoginScreen: React.FC = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter email and password.');
      return;
    }
    setIsLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Auth state listener in AppNavigator will handle navigation
    } catch (err: any) {
      dispatch(setError(err.message));
      Alert.alert('Login failed', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.emeraldDark, colors.emerald]} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.globe}>🌍</Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue exploring</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.gray400}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.gray400}
              secureTextEntry
            />

            <TouchableOpacity
              style={[styles.loginBtn, isLoading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.loginBtnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.signUpLink} onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.signUpText}>
                Don't have an account?{' '}
                <Text style={styles.signUpBold}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing[6] },
  header: { alignItems: 'center', marginBottom: spacing[8] },
  globe: { fontSize: 64, marginBottom: spacing[4] },
  title: { ...typography.h1, color: colors.white, marginBottom: spacing[1] },
  subtitle: { ...typography.body, color: 'rgba(255,255,255,0.7)' },
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: spacing[6],
    ...shadow.lg,
  },
  fieldLabel: { ...typography.label, color: colors.textSecondary, marginBottom: spacing[1] },
  input: {
    backgroundColor: colors.gray50,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing[5],
    borderWidth: 1,
    borderColor: colors.border,
  },
  loginBtn: {
    backgroundColor: colors.emerald,
    borderRadius: 40,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { ...typography.buttonLarge, color: colors.white },
  signUpLink: { alignItems: 'center', marginTop: spacing[4] },
  signUpText: { ...typography.bodySmall, color: colors.textSecondary },
  signUpBold: { color: colors.emerald, fontWeight: '700' },
});

export default LoginScreen;
