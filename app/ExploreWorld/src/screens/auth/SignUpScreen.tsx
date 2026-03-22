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
import { signUp } from '../../services/firebase/auth';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const SignUpScreen: React.FC = () => {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<any>();

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Passwords don\'t match', 'Please re-enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email.trim().toLowerCase(), password, name.trim());
    } catch (err: any) {
      Alert.alert('Sign up failed', err.message);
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
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.globe}>✈️</Text>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Join millions of explorers</Text>
          </View>

          <View style={styles.card}>
            {[
              { label: 'Full Name', value: name, setter: setName, placeholder: 'Arjun Sharma' },
              { label: 'Email', value: email, setter: setEmail, placeholder: 'you@example.com', keyboard: 'email-address', cap: 'none' },
              { label: 'Password', value: password, setter: setPassword, placeholder: '8+ characters', secure: true },
              { label: 'Confirm Password', value: confirm, setter: setConfirm, placeholder: '••••••••', secure: true },
            ].map(field => (
              <View key={field.label}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={field.value}
                  onChangeText={field.setter as any}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.gray400}
                  secureTextEntry={field.secure}
                  keyboardType={(field.keyboard as any) ?? 'default'}
                  autoCapitalize={(field.cap as any) ?? 'words'}
                  autoCorrect={false}
                />
              </View>
            ))}

            <TouchableOpacity
              style={[styles.btn, isLoading && styles.btnDisabled]}
              onPress={handleSignUp}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.btnText}>Create Account</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
              <Text style={styles.backText}>
                Already have an account? <Text style={styles.backBold}>Sign In</Text>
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
  header: { alignItems: 'center', marginBottom: spacing[6] },
  globe: { fontSize: 56, marginBottom: spacing[3] },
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
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: colors.border,
  },
  btn: {
    backgroundColor: colors.emerald,
    borderRadius: 40,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { ...typography.buttonLarge, color: colors.white },
  backLink: { alignItems: 'center', marginTop: spacing[4] },
  backText: { ...typography.bodySmall, color: colors.textSecondary },
  backBold: { color: colors.emerald, fontWeight: '700' },
});

export default SignUpScreen;
