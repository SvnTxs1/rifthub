import * as profilesRepo from '@/lib/repositories/profilesRepo';
import { NotFoundError } from '@/lib/errors';

export async function findOrCreateProfileByAuth(authUid: string, payload: any) {
  let profile = await profilesRepo.findProfileByAuthUid(authUid);
  if (!profile) {
    profile = await profilesRepo.createProfile({ auth_uid: authUid, username: payload.username ?? payload.email, email: payload.email });
  }
  return profile;
}

export async function getProfileById(id: string) {
  const p = await profilesRepo.findProfileById(id);
  if (!p) throw new NotFoundError('Profile not found');
  return p;
}
