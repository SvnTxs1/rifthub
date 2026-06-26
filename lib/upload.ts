import { supabase } from './supabaseClient';
import { v4 as uuidv4 } from 'uuid';

export async function uploadFile(bucket: string, fileBuffer: Buffer, filename?: string, contentType?: string) {
  const key = filename ?? `${uuidv4()}`;
  const { data, error } = await supabase.storage.from(bucket).upload(key, fileBuffer, {
    contentType: contentType ?? 'application/octet-stream',
    upsert: false,
  });
  if (error) throw error;
  return data;
}

export function getPublicUrl(bucket: string, path: string) {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
