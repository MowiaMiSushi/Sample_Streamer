import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { SITE, matchDemoCredentials } from '@/lib/siteConfig';

const AuthContext = createContext(undefined);

const getStoredUser = () => {
  let userData = localStorage.getItem(SITE.storageKey);
  if (!userData && SITE.legacyStorageKey) {
    userData = localStorage.getItem(SITE.legacyStorageKey);
    if (userData) {
      localStorage.setItem(SITE.storageKey, userData);
      localStorage.removeItem(SITE.legacyStorageKey);
    }
  }
  return userData;
};

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const fetchUserData = useCallback(async (twitchId) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('twitch_id', twitchId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }, []);

  const fetchUserById = useCallback(async (id) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }, []);

  const fetchUserByEmail = useCallback(async (email) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .ilike('email', email.trim())
      .maybeSingle();

    if (error) throw error;
    return data;
  }, []);

  const persistUser = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem(SITE.storageKey, JSON.stringify(userData));
  }, []);

  const refreshUserFromDb = useCallback(async (currentUser) => {
    if (!currentUser) return null;

    if (currentUser.twitch_id) {
      return fetchUserData(currentUser.twitch_id);
    }
    if (currentUser.id) {
      return fetchUserById(currentUser.id);
    }
    if (currentUser.email) {
      return fetchUserByEmail(currentUser.email);
    }
    return null;
  }, [fetchUserData, fetchUserById, fetchUserByEmail]);

  const refreshUser = useCallback(async () => {
    const current = userRef.current;
    if (!current) return;

    try {
      const updatedUser = await refreshUserFromDb(current);
      if (updatedUser) {
        persistUser(updatedUser);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  }, [refreshUserFromDb, persistUser]);

  // hydrate z localStorage, potem refresh z DB w tle
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const userData = getStoredUser();
        if (userData) {
          const parsedUser = JSON.parse(userData);
          if (!cancelled) {
            setUser(parsedUser);
            setLoading(false);
          }

          try {
            const freshUser = await refreshUserFromDb(parsedUser);
            if (!cancelled && freshUser) {
              persistUser(freshUser);
            }
          } catch (error) {
            console.warn('Nie udało się odświeżyć użytkownika — używam danych z pamięci:', error);
          }
        } else if (!cancelled) {
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth init error:', error);
        if (!cancelled) {
          localStorage.removeItem(SITE.storageKey);
          setUser(null);
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [refreshUserFromDb, persistUser]);

  // postgres_changes na wierszu zalogowanego usera
  useEffect(() => {
    if (!user?.id) return undefined;

    const channel = supabase
      .channel(`public:users:id=eq.${user.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${user.id}` },
        (payload) => {
          toast({
            title: 'Twój status został zaktualizowany!',
            description: 'Zmiany zostały zastosowane.',
          });
          const updated = { ...userRef.current, ...payload.new };
          setUser(updated);
          localStorage.setItem(SITE.storageKey, JSON.stringify(updated));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, toast]);

  const loginWithTwitch = useCallback(() => {
    const redirectUri = `${window.location.origin}/auth/callback`;
    const scope = 'user:read:email';
    const authUrl = `https://id.twitch.tv/oauth2/authorize?client_id=${SITE.twitchClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}`;
    window.location.href = authUrl;
  }, []);

  const loginWithEmail = useCallback(async (email, password, { impersonateMemberId } = {}) => {
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    const demoMatch = matchDemoCredentials(trimmedEmail, trimmedPassword);
    if (!demoMatch || demoMatch.role !== 'admin') {
      throw new Error('Nieprawidłowy email lub hasło administratora.');
    }

    if (impersonateMemberId) {
      const member = await fetchUserById(impersonateMemberId);
      if (!member) {
        throw new Error('Wybrany członek nie istnieje w bazie.');
      }
      if (member.role === 'admin' || member.is_admin) {
        throw new Error('Nie można zalogować się jako konto administratora.');
      }

      persistUser(member);
      setLoading(false);
      toast({
        title: 'Zalogowano jako członek',
        description: `Tryb demo: ${member.twitch_display_name}`,
      });
      return member;
    }

    const profile = await fetchUserByEmail(trimmedEmail);
    if (!profile) {
      throw new Error('Brak rekordu admina w tabeli users.');
    }

    if (profile.role !== 'admin' && !profile.is_admin) {
      throw new Error('Konto admina nie jest poprawnie skonfigurowane w bazie.');
    }

    persistUser(profile);
    setLoading(false);
    toast({
      title: 'Zalogowano jako admin',
      description: `Witaj, ${profile.twitch_display_name}!`,
    });

    return profile;
  }, [fetchUserByEmail, fetchUserById, persistUser, toast]);

  const logout = useCallback(() => {
    localStorage.removeItem(SITE.storageKey);
    setUser(null);
    toast({
      title: 'Wylogowano',
      description: 'Do zobaczenia!',
    });
  }, [toast]);

  const value = {
    user,
    loading,
    loginWithTwitch,
    loginWithEmail,
    logout,
    refreshUser,
    isAdmin: user?.role === 'admin' || user?.is_admin === true,
    isApproved: user?.status === 'approved',
    isPending: user?.status === 'pending',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
