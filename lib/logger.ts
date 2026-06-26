export function logInfo(message: string, meta?: any) {
  console.info('[info]', message, meta ?? '');
}

export function logWarn(message: string, meta?: any) {
  console.warn('[warn]', message, meta ?? '');
}

export function logError(message: string, meta?: any) {
  console.error('[error]', message, meta ?? '');
}
