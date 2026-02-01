import React, { createContext, useState, useEffect, useContext } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { AuthUser, Organization } from '../types';

interface AuthContextType {
  session: Session | null;
  user: AuthUser | null;
  organization: Organization | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, userData: any) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔵 [AUTH] Initializing auth context...');
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('🔵 [AUTH] Initial session check:', {
        hasSession: !!session,
        userId: session?.user?.id,
        error: error ? error.message : 'No error',
      });
      
      setSession(session);
      if (session) {
        loadUserData(session.user.id);
      } else {
        console.log('🔵 [AUTH] No session found, setting loading to false');
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('🔵 [AUTH] Auth state changed:', {
        event,
        hasSession: !!session,
        userId: session?.user?.id,
      });
      
      setSession(session);
      if (session) {
        loadUserData(session.user.id);
      } else {
        console.log('🔵 [AUTH] Session cleared, resetting state');
        setUser(null);
        setOrganization(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserData = async (userId: string) => {
    console.log('🔵 [LOAD_USER] Loading user data for:', userId);
    try {
      // Load user data from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*, organizations(*)')
        .eq('id', userId)
        .single();

      console.log('🔵 [LOAD_USER] Query response:', {
        hasData: !!userData,
        error: userError ? userError.message : 'No error',
        errorDetails: userError ? JSON.stringify(userError, null, 2) : null,
      });

      if (userError) {
        console.error('❌ [LOAD_USER] Error loading user data:', userError);
        throw userError;
      }

      if (userData) {
        console.log('✅ [LOAD_USER] User data loaded:', {
          id: userData.id,
          email: userData.email,
          role: userData.role,
          org_id: userData.org_id,
          hasOrganization: !!userData.organizations,
        });
        setUser({
          id: userData.id,
          email: userData.email,
          role: userData.role,
          org_id: userData.org_id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          phone: userData.phone,
          status: userData.status,
          organization: userData.organizations,
        });
        setOrganization(userData.organizations);
      } else {
        console.warn('⚠️ [LOAD_USER] No user data returned');
      }
    } catch (error) {
      console.error('❌ [LOAD_USER] Error loading user data:', error);
      console.error('❌ [LOAD_USER] Error details:', JSON.stringify(error, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('🔵 [SIGNIN] Attempting sign in for:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('🔵 [SIGNIN] Sign in response:', {
      hasSession: !!data.session,
      userId: data.session?.user?.id,
      error: error ? error.message : 'No error',
    });

    if (error) {
      console.error('❌ [SIGNIN] Sign in error:', error);
      throw error;
    }

    console.log('✅ [SIGNIN] Sign in successful');
  };

  const signUp = async (email: string, password: string, userData: any) => {
    console.log('🔵 [SIGNUP] Starting signup process...');
    console.log('🔵 [SIGNUP] Email:', email);
    console.log('🔵 [SIGNUP] UserData:', JSON.stringify(userData, null, 2));

    try {
      // First create the auth user
      console.log('🔵 [SIGNUP] Step 1: Creating auth user...');
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      console.log('🔵 [SIGNUP] Auth response:', {
        user: authData?.user ? 'User created' : 'No user',
        error: authError ? authError.message : 'No error',
      });

      if (authError) {
        console.error('❌ [SIGNUP] Auth error:', authError);
        throw authError;
      }

      if (!authData.user) {
        console.error('❌ [SIGNUP] No user returned from auth.signUp');
        throw new Error('Failed to create user account');
      }

      console.log('✅ [SIGNUP] Step 1 complete: Auth user created:', authData.user.id);

      // Create organization
      console.log('🔵 [SIGNUP] Step 2: Creating organization...');
      const { data: orgData, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: userData.organizationName,
          business_type: userData.businessType,
          subscription_plan: 'basic',
          status: 'active',
        })
        .select()
        .single();

      console.log('🔵 [SIGNUP] Organization response:', {
        data: orgData ? 'Organization created' : 'No data',
        error: orgError ? orgError.message : 'No error',
        errorDetails: orgError ? JSON.stringify(orgError, null, 2) : null,
      });

      if (orgError) {
        console.error('❌ [SIGNUP] Organization error:', orgError);
        console.error('❌ [SIGNUP] Organization error details:', JSON.stringify(orgError, null, 2));
        throw orgError;
      }

      if (!orgData) {
        console.error('❌ [SIGNUP] No organization data returned');
        throw new Error('Failed to create organization');
      }

      console.log('✅ [SIGNUP] Step 2 complete: Organization created:', orgData.id);

      // Create user record
      console.log('🔵 [SIGNUP] Step 3: Creating user record...');
      const { data: userRecord, error: userError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          org_id: orgData.id,
          email: email,
          first_name: userData.firstName,
          last_name: userData.lastName,
          role: 'admin',
          status: 'active',
        })
        .select()
        .single();

      console.log('🔵 [SIGNUP] User record response:', {
        data: userRecord ? 'User record created' : 'No data',
        error: userError ? userError.message : 'No error',
        errorDetails: userError ? JSON.stringify(userError, null, 2) : null,
      });

      if (userError) {
        console.error('❌ [SIGNUP] User record error:', userError);
        console.error('❌ [SIGNUP] User record error details:', JSON.stringify(userError, null, 2));
        throw userError;
      }

      console.log('✅ [SIGNUP] Step 3 complete: User record created');
      console.log('✅ [SIGNUP] All steps complete! Signup successful');
    } catch (error: any) {
      console.error('❌ [SIGNUP] Final error caught:', error);
      console.error('❌ [SIGNUP] Error message:', error?.message);
      console.error('❌ [SIGNUP] Error code:', error?.code);
      console.error('❌ [SIGNUP] Error details:', error?.details);
      console.error('❌ [SIGNUP] Full error:', JSON.stringify(error, null, 2));
      throw error;
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const refreshUser = async () => {
    if (session?.user.id) {
      await loadUserData(session.user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        organization,
        loading,
        signIn,
        signUp,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
