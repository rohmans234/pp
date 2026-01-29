'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConnected } from '@/lib/supabase';
import { UserProfile } from '@/lib/types';
import { useToast } from './use-toast';
import { useRouter } from 'next/navigation';
import { initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
  createUserWithRole: (email: string, pass: string, role: 'admin' | 'superadmin') => Promise<any>;
  isLocalMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(!isSupabaseConnected);
  
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (isLocalMode) {
      toast({
        title: 'Mode Lokal Aktif',
        description: 'Aplikasi berjalan tanpa koneksi database. Perubahan tidak akan disimpan.',
        duration: 5000,
      });
      const superadminProfile = initialUsers.find(u => u.role === 'superadmin');
      if (superadminProfile) {
        setUser({ id: superadminProfile.id, email: superadminProfile.email } as User);
        setUserProfile(superadminProfile);
      }
      setLoading(false);
      return;
    }

    // The onAuthStateChange listener handles the initial session ('INITIAL_SESSION' event)
    // and any subsequent auth changes.
    const { data: authListener } = supabase!.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        // Lightweight debug: avoid printing full tokens, show presence and lengths only
        try {
          const tokenPreview = session.access_token ? `${session.access_token.slice(0, 6)}...(${session.access_token.length})` : null;
          console.debug('Auth session event', { event, userId: session.user?.id, hasAccessToken: !!session.access_token, tokenPreview });
          const currentSession = await supabase!.auth.getSession();
          console.debug('supabase.auth.getSession()', { sessionPresent: !!currentSession?.data?.session });
        } catch (e) {
          console.debug('Error inspecting session', e);
        }

        setUser(session.user);
        const { data: profile, error: profileError } = await supabase!
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profileError) {
          console.error('Error fetching user profile:', profileError, { userId: session.user.id });
          try {
            console.debug('profileError properties', Object.getOwnPropertyNames(profileError), profileError);
          } catch (e) {
            console.debug('Could not enumerate profileError properties', e);
          }
          toast({ variant: 'destructive', title: 'Gagal Memuat Profil', description: profileError.message || JSON.stringify(profileError) });
          setUserProfile(null);
        } else {
          setUserProfile(profile as UserProfile);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [isLocalMode, toast]);

  const login = async (email: string, pass: string) => {
    if (!supabase) throw new Error("Supabase not connected");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
        setLoading(false);
        throw error;
    }
    // onAuthStateChange will handle setting user, profile and loading state.
  };

  const logout = async () => {
    if (supabase) {
      setLoading(true);
      await supabase.auth.signOut();
    }
    // onAuthStateChange will set user to null and loading to false.
    router.push('/login');
  };

  const createUserWithRole = async (email: string, pass: string, role: 'admin' | 'superadmin') => {
      if (!supabase) {
        toast({
          variant: "destructive",
          title: "Fitur Tidak Tersedia",
          description: "Manajemen pengguna memerlukan koneksi ke Supabase."
        });
        return;
      }
      try {
          const { data, error: signUpError } = await supabase.auth.signUp({
              email: email,
              password: pass,
          });

          if (signUpError) throw signUpError;
          if (!data.user) throw new Error("User not created in auth.");

          const { error: insertError } = await supabase.from('users').insert({
              id: data.user.id,
              email: email,
              role: role,
              created_at: new Date().toISOString(),
          });

          if (insertError) throw insertError;
          
          toast({ title: "Pengguna Dibuat", description: "Akun admin baru berhasil dibuat." });

      } catch (error: any) {
          console.error("Error creating user: ", error);
          toast({
              variant: "destructive",
              title: "Gagal Membuat Pengguna",
              description: error.message || "Terjadi kesalahan saat membuat pengguna baru."
          });
          throw error;
      }
  }

  const value = { user, userProfile, loading, login, logout, createUserWithRole, isLocalMode };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
