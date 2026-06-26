import * as paymentLib from '@/lib/payment';
import * as transactionsRepo from '@/lib/repositories/transactionsRepo';

export async function createEntryPayment({ tournamentId, profileId, amount, method }: any) {
  // create transaction record
  const tx = await transactionsRepo.createTransaction({ tournament_id: tournamentId, profile_id: profileId, amount, method, status: 'pending' });

  // create provider charge
  const charge = await paymentLib.createAsaasCharge({ customer: profileId, value: amount, description: `Entry ${tournamentId}`, externalReference: tx.id });

  // update transaction with provider ref
  await transactionsRepo.updateTransaction(tx.id, { provider: 'asaas', provider_ref: charge.id });

  return { tx, charge };
}
