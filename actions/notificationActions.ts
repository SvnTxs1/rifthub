import * as notifications from '@/services/notificationService';

export async function sendNotificationAction(profileId: string, type: string, payload: any) {
  return notifications.notifyProfile(profileId, type, payload);
}
