import { PlaidTokenCipher } from './plaid-token.crypto';

describe('PlaidTokenCipher', () => {
  const key = Buffer.alloc(32, 1).toString('base64');
  const token = 'access-sandbox-test-token';
  const cipher = new PlaidTokenCipher(key);

  it('encrypts and decrypts tokens without storing plaintext', () => {
    const encrypted = cipher.encrypt(token);
    expect(encrypted).toMatch(/^v1:/);
    expect(encrypted).not.toContain(token);
    expect(cipher.decrypt(encrypted)).toBe(token);
  });

  it('uses a fresh IV for every encryption', () => {
    const first = cipher.encrypt(token);
    const second = cipher.encrypt(token);
    expect(first.split(':')[1]).not.toBe(second.split(':')[1]);
    expect(cipher.decrypt(second)).toBe(token);
  });

  it('rejects a modified ciphertext', () => {
    const parts = cipher.encrypt(token).split(':');
    const bytes = Buffer.from(parts[3], 'base64url');
    bytes[0] ^= 1;
    parts[3] = bytes.toString('base64url');
    expect(() => cipher.decrypt(parts.join(':'))).toThrow('Could not decrypt Plaid token');
  });

  it('rejects a different encryption key', () => {
    const other = new PlaidTokenCipher(Buffer.alloc(32, 2).toString('base64'));
    expect(() => other.decrypt(cipher.encrypt(token))).toThrow('Could not decrypt Plaid token');
  });

  it.each(['', 'short', Buffer.alloc(31).toString('base64')])(
    'rejects an invalid key',
    (invalid) => {
      expect(() => new PlaidTokenCipher(invalid)).toThrow('PLAID_TOKEN_ENCRYPTION_KEY');
    },
  );

  it.each([token, 'v1:invalid', 'v1::::'])('rejects non-encrypted or malformed values', (value) => {
    expect(() => cipher.decrypt(value)).toThrow('Could not decrypt Plaid token');
  });
});
