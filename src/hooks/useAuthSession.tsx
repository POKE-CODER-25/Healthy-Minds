import { User, onAuthStateChanged } from 'firebase/auth';
import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';

import { auth } from '@/config/firebase';
import { getOrCreateCurrentFitnessPlan } from '@/services/fitnessPlanService';
import { ensureUserProfile, getUserProfile } from '@/services/profileService';
import { FitnessPlan, UserProfile } from '@/types/fitness';

type AuthSessionContextValue = {
  user: User | null;
  profile: UserProfile | null;
  fitnessPlan: FitnessPlan | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fitnessPlan, setFitnessPlan] = useState<FitnessPlan | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    if (!auth.currentUser) {
      setProfile(null);
      setFitnessPlan(null);
      return;
    }

    const latestProfile = await getUserProfile(auth.currentUser.uid);
    setProfile(latestProfile);
    setFitnessPlan(await getOrCreateCurrentFitnessPlan(latestProfile));
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setLoading(true);
      setUser(nextUser);

      try {
        if (nextUser) {
          const ensuredProfile = await ensureUserProfile(nextUser);
          setProfile(ensuredProfile);
          setFitnessPlan(await getOrCreateCurrentFitnessPlan(ensuredProfile));
        } else {
          setProfile(null);
          setFitnessPlan(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({ user, profile, fitnessPlan, loading, refreshProfile }),
    [user, profile, fitnessPlan, loading],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) {
    throw new Error('useAuthSession must be used within AuthSessionProvider');
  }

  return context;
}
