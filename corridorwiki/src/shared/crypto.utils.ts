import { createHmac } from 'crypto';

/**
 * Hash un numéro de téléphone avec HMAC-SHA256 + salt
 * SÉCURITÉ : ne jamais stocker de numéro en clair dans la base
 */
export function hashPhone(phone: string, salt: string): string {
  return createHmac('sha256', salt).update(phone.trim()).digest('hex');
}

/**
 * Vérifie la signature HMAC du webhook WhatsApp (Meta)
 * SÉCURITÉ : rejeter toute requête sans signature valide
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  appSecret: string,
): boolean {
  const expectedSignature =
    'sha256=' + createHmac('sha256', appSecret).update(payload).digest('hex');

  // Comparaison en temps constant pour éviter les timing attacks
  if (expectedSignature.length !== signature.length) return false;
  let result = 0;
  for (let i = 0; i < expectedSignature.length; i++) {
    result |= expectedSignature.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return result === 0;
}
