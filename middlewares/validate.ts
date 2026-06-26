import { ZodSchema } from 'zod';
import { BadRequestError } from '@/lib/errors';

export function validateSchema<T>(schema: ZodSchema<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new BadRequestError('Validation failed', result.error.flatten());
  }
  return result.data;
}
