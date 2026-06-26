import { supabase } from './supabaseClient';
import { NotFoundError, UnauthorizedError } from './errors';

export async function getCurrentUserProfile(): Promise<any | null> {
  // Try to read current JWT claims via Postgres setting (common in Supabase functions)
  try {
    const uid = process.env.SUPABASE_SERVICE_ROLE ? null : null; // placeholder
  } catch (e) {
    // ignore
  }

  // Fallback: attempt to read from Supabase using server-side cookie not available here.
  return null;
}

export async function requireUserProfileOrThrow(uid: string | null) {
  if (!uid) throw new UnauthorizedError('User not authenticated');
  const { data, error } = await supabase.from('profiles').select('*').eq('auth_uid', uid).single();
  if (error) throw new NotFoundError('Profile not found');
  return data;
}
