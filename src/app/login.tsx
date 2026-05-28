import { signInWithEmailAndPassword } from 'firebase/auth';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthForm } from '@/components/AuthForm';
import { GradientHero } from '@/components/PremiumUI';
import { ScreenHeader } from '@/components/ScreenHeader';
import { auth } from '@/config/firebase';
import { Colors, Spacing } from '@/constants/theme';

export default function LoginScreen() {
  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <GradientHero colors={['#ecfdf4', '#ffffff', '#eaf5ff']} style={styles.authHero}>
              <Text style={styles.heroKicker}>Daily reset</Text>
              <Text style={styles.heroTitle}>Pick up exactly where your discipline left off.</Text>
            </GradientHero>
            <ScreenHeader
              eyebrow="Welcome back"
              title="Return to your system."
              subtitle="Your path, reports, streaks, and discipline state stay attached to your account."
            />
            <AuthForm
              buttonLabel="Login"
              onSubmit={login}
              footer={
                <Pressable onPress={() => router.push('/signup')} style={styles.footer}>
                  <Text style={styles.footerText}>New here? Create an account</Text>
                </Pressable>
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f7fbf8',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: Spacing.five,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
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
