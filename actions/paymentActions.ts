import * as paymentService from '@/services/paymentService';

export async function createEntryPaymentAction(tournamentId: string, profileId: string, amount: number) {
  return paymentService.createEntryPayment({ tournamentId, profileId, amount, method: 'pix' });
}
