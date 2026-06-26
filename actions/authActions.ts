import { validateSchema } from '@/middlewares/validate';
import { registerSchema } from '@/validators/auth';
import * as authService from '@/services/authService';

export async function registerAction(formData: any) {
  const dto = validateSchema(registerSchema, formData);
  // TODO: call supabase auth to create user and then create profile
  const profile = await authService.findOrCreateProfileByAuth(formData.authUid ?? '', dto);
  return { profile };
}

export async function getProfileAction(authUid: string) {
  return authService.getProfileById(authUid);
}
