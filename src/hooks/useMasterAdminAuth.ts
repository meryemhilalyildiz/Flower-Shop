import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { checkMasterAdminAccess } from '../services/adminApi';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export function useMasterAdminAuth() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<SupabaseUser | null>(null);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);

  useEffect(() => {
    async function loadAuth() {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          setProfile(user);
          const masterAdminCheck = await checkMasterAdminAccess(user.id);
          setIsMasterAdmin(masterAdminCheck);
        } else {
          setProfile(null);
          setIsMasterAdmin(false);
        }
      } catch (error) {
        console.error('Master admin auth hatası:', error);
        setProfile(null);
        setIsMasterAdmin(false);
      } finally {
        setLoading(false);
      }
    }

    loadAuth();

    // Auth state değişikliklerini dinle
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setProfile(session.user);
        const masterAdminCheck = await checkMasterAdminAccess(session.user.id);
        setIsMasterAdmin(masterAdminCheck);
      } else {
        setProfile(null);
        setIsMasterAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { loading, profile, isMasterAdmin };
}