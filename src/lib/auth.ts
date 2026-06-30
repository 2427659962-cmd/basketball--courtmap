import { getSupabase } from './supabase';
import { isSupabaseConfigured } from './config';

let initPromise: Promise<string | null> | null = null;

/** Anonymous auth — one device = one user, upgradeable to phone/wechat later */
export async function ensureAuth(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  if (initPromise) return initPromise;

  initPromise = (async () => {
    const supabase = getSupabase();
    if (!supabase) return null;

    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user.id) {
      return sessionData.session.user.id;
    }

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error('[auth] anonymous sign-in failed:', error.message);
      return null;
    }
    return data.user?.id ?? null;
  })();

  return initPromise;
}

export async function getUserId(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}
