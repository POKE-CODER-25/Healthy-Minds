import { createUserWithEmailAndPassword } from 'firebase/auth';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { AuthForm } from '@/components/AuthForm';
import { GradientHero } from '@/components/PremiumUI';
import { ScreenHeader } from '@/components/ScreenHeader';
import { auth } from '@/config/firebase';
import { Colors, Spacing } from '@/constants/theme';

export default function SignupScreen() {
  async function signup(email: string, password: string) {
    await createUserWithEmailAndPassword(auth, email, password);
    router.replace('/');
  }

  return (
    <AppShell style={styles.container}>
      <GradientHero colors={['#fff7ed', '#ffffff', '#ecfdf4']} style={styles.authHero}>
        <Text style={styles.heroKicker}>First baseline</Text>
        <Text style={styles.heroTitle}>Create the account that carries your body path.</Text>
      </GradientHero>
      <ScreenHeader
        eyebrow="Start clean"
        title="Create your Healthy Minds account."
        subtitle="After signup, you will choose a body path and complete your first body report."
      />
      <AuthForm
        buttonLabel="Create Account"
        onSubmit={signup}
        footer={
          <Pressable onPress={() => router.push('/login')} style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? Login</Text>
          </Pressable>
        }
      />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    gap: Spacing.three,
  },
  authHero: {
    minHeight: 132,
    justifyContent: 'flex-end',
  },
  heroKicker: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: Colors.light.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    marginTop: Spacing.two,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  footerText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '800',
  },
});
