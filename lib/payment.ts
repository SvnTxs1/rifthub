import fetch from 'node-fetch';
import { AppError } from './errors';

const ASAAS_BASE = process.env.ASAAS_API_URL || 'https://www.asaas.com/api/v3';
const ASAAS_TOKEN = process.env.ASAAS_API_KEY || '';

export async function createAsaasCharge(payload: any) {
  if (!ASAAS_TOKEN) throw new AppError('Asaas token missing', 500);
  const res = await fetch(`${ASAAS_BASE}/payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ASAAS_TOKEN}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new AppError('Asaas create charge failed', res.status, 'payment_error', data);
  return data;
}

export async function getAsaasPayment(paymentId: string) {
  if (!ASAAS_TOKEN) throw new AppError('Asaas token missing', 500);
  const res = await fetch(`${ASAAS_BASE}/payments/${paymentId}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${ASAAS_TOKEN}` },
  });
  const data = await res.json();
  if (!res.ok) throw new AppError('Asaas fetch failed', res.status, 'payment_error', data);
  return data;
}
