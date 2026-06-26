import * as uploadLib from '@/lib/upload';

export async function uploadAvatarAction(fileBuffer: Buffer, filename: string, contentType: string) {
  return uploadLib.uploadFile('avatars', fileBuffer, filename, contentType);
}
