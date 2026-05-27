import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

type AuthFormProps = {
  buttonLabel: string;
  footer: ReactNode;
  onSubmit: (email: string, password: string) => Promise<void>;
};

export function AuthForm({ buttonLabel, footer, onSubmit }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);

    try {
      await onSubmit(email.trim(), password);
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'Authentication failed.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient
      colors={['#ffffff', '#f4fbf6']}
      end={{ x: 1, y: 1 }}
      start={{ x: 0, y: 0 }}
      style={[styles.form, Shadow.soft]}
    >
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>Account access</Text>
        <Text style={styles.formSubtitle}>Keep your progress synced across every session.</Text>
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="#9aa69f"
          style={styles.input}
          value={email}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          onChangeText={setPassword}
          placeholder="Minimum 6 characters"
          placeholderTextColor="#9aa69f"
          secureTextEntry
          style={styles.input}
          value={password}
        />
      </View>
      {error ? <Text style={styles.error}>We could not complete this request. {error}</Text> : null}
      <PrimaryButton disabled={loading} label={loading ? 'Please wait...' : buttonLabel} onPress={submit} />
      {footer}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    padding: Spacing.four,
    overflow: 'hidden',
  },
  formHeader: {
    gap: Spacing.one,
    marginBottom: Spacing.one,
  },
  formTitle: {
    color: Colors.light.text,
    fontSize: 21,
    fontWeight: '900',
  },
  formSubtitle: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  field: {
    gap: Spacing.two,
  },
  label: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
  input: {
    minHeight: 54,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#e8f0eb',
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: Spacing.three,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: Colors.light.danger,
    fontSize: 13,
    lineHeight: 18,
  },
});
