import { supabase } from '@/lib/supabaseClient';

export async function createTransaction(tx: any) {
  const { data, error } = await supabase.from('transactions').insert(tx).select().single();
  if (error) throw error;
  return data;
}

export async function updateTransaction(id: string, patch: any) {
  const { data, error } = await supabase.from('transactions').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
}
