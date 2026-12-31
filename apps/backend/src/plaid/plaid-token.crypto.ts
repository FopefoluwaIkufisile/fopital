import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const PLAID_TOKEN_PREFIX = 'v1:';

export class PlaidTokenCipher {
  private readonly key: Buffer;

  constructor(encodedKey = process.env.PLAID_TOKEN_ENCRYPTION_KEY) {
    if (!encodedKey || !/^[A-Za-z0-9+/]{43}=$/.test(encodedKey)) {
      throw new Error('PLAID_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key');
    }

    const key = Buffer.from(encodedKey, 'base64');
    if (key.length !== 32 || key.toString('base64') !== encodedKey) {
      throw new Error('PLAID_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key');
    }

    this.key = key;
  }

  encrypt(token: string): string {
    if (!token) throw new Error('Cannot encrypt an empty Plaid token');

    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv, {
      authTagLength: 16,
    });
    const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
    return [
      'v1',
      iv.toString('base64url'),
      cipher.getAuthTag().toString('base64url'),
      encrypted.toString('base64url'),
    ].join(':');
  }

  decrypt(value: string): string {
    try {
      const parts = value.split(':');
      if (parts.length !== 4 || parts[0] !== 'v1') throw new Error();

      const [iv, tag, encrypted] = parts.slice(1).map((part) => {
        const bytes = Buffer.from(part, 'base64url');
        if (!bytes.length || bytes.toString('base64url') !== part) throw new Error();
        return bytes;
      });
      if (iv.length !== 12 || tag.length !== 16) throw new Error();

      const decipher = createDecipheriv('aes-256-gcm', this.key, iv, {
        authTagLength: 16,
      });
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    } catch {
      throw new Error('Could not decrypt Plaid token');
    }
  }
}
