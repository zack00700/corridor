import { hashPhone, verifyWebhookSignature } from './crypto.utils';
import { createHmac } from 'crypto';

describe('Crypto Utils', () => {
  describe('hashPhone', () => {
    const salt = 'test_salt_123';

    it('should produce consistent hash for same input', () => {
      const h1 = hashPhone('+22890123456', salt);
      const h2 = hashPhone('+22890123456', salt);
      expect(h1).toBe(h2);
    });

    it('should produce 64-char hex string (SHA-256)', () => {
      const hash = hashPhone('+22890123456', salt);
      expect(hash.length).toBe(64);
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    });

    it('should produce different hashes for different phones', () => {
      const h1 = hashPhone('+22890123456', salt);
      const h2 = hashPhone('+22890123457', salt);
      expect(h1).not.toBe(h2);
    });

    it('should produce different hashes for different salts', () => {
      const h1 = hashPhone('+22890123456', 'salt_a');
      const h2 = hashPhone('+22890123456', 'salt_b');
      expect(h1).not.toBe(h2);
    });

    it('should trim whitespace from phone', () => {
      const h1 = hashPhone('+22890123456', salt);
      const h2 = hashPhone('  +22890123456  ', salt);
      expect(h1).toBe(h2);
    });
  });

  describe('verifyWebhookSignature', () => {
    const appSecret = 'meta_app_secret_test';

    it('should validate correct signature', () => {
      const payload = '{"entry":[{"id":"123"}]}';
      const sig = 'sha256=' + createHmac('sha256', appSecret).update(payload).digest('hex');
      expect(verifyWebhookSignature(payload, sig, appSecret)).toBe(true);
    });

    it('should reject incorrect signature', () => {
      const payload = '{"entry":[{"id":"123"}]}';
      expect(verifyWebhookSignature(payload, 'sha256=wrong', appSecret)).toBe(false);
    });

    it('should reject signature with different length', () => {
      const payload = '{"entry":[{"id":"123"}]}';
      expect(verifyWebhookSignature(payload, 'sha256=abc', appSecret)).toBe(false);
    });

    it('should reject tampered payload', () => {
      const original = '{"entry":[{"id":"123"}]}';
      const sig = 'sha256=' + createHmac('sha256', appSecret).update(original).digest('hex');
      const tampered = '{"entry":[{"id":"HACKED"}]}';
      expect(verifyWebhookSignature(tampered, sig, appSecret)).toBe(false);
    });
  });
});
