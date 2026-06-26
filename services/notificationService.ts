import * as notificationsLib from '@/lib/notifications';

export async function notifyProfile(profileId: string, type: string, payload: any) {
  return notificationsLib.createNotification(profileId, type, payload);
}
