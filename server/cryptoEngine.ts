import crypto from 'node:crypto';

export interface DsgvoExportRecord {
  uid?: string;
  email?: string;
  displayName?: string;
  handle?: string;
  deviceModel?: string;
  androidVersion?: string;
  xp?: number;
  testsCompleted?: number;
  reviewsWritten?: number;
  appsSubmitted?: number;
  category?: string;
  status?: string;
}

export interface AnonymizedRecord {
  pseudonymId: string;
  emailMask: string;
  androidOsFamily: string;
  xp: number;
  testsCompleted: number;
  reviewsWritten: number;
  appsSubmitted: number;
  category?: string;
  status?: string;
}

export interface EncryptedEnvelope {
  algorithm: 'aes-256-gcm';
  opensslVersion: string;
  kdf: 'scrypt';
  saltHex: string;
  ivHex: string;
  authTagHex: string;
  ciphertextHex: string;
  anonymizedCount: number;
  exportedAt: string;
}

function maskEmail(email?: string): string {
  if (!email || !email.includes('@')) return 'redacted@dsgvo.local';
  const [local, domain] = email.split('@');
  const prefix = local.slice(0, 1) || 'u';
  return `${prefix}***@${domain}`;
}

function normalizeOsFamily(androidVersion?: string): string {
  if (!androidVersion) return 'Unbekannt';
  const match = androidVersion.match(/\d+/);
  return match ? `Android ${match[0]}` : 'Android';
}

export function pseudonymizeId(uid: string, salt: string): string {
  const digest = crypto.createHmac('sha256', salt).update(uid).digest('hex');
  return `anon_${digest.slice(0, 16)}`;
}

export function anonymizeDsgvoRecords(
  records: DsgvoExportRecord[],
  salt: string
): AnonymizedRecord[] {
  return records.map((rec) => ({
    pseudonymId: pseudonymizeId(rec.uid || rec.handle || 'anonymous', salt),
    emailMask: maskEmail(rec.email),
    androidOsFamily: normalizeOsFamily(rec.androidVersion),
    xp: typeof rec.xp === 'number' ? rec.xp : 0,
    testsCompleted: typeof rec.testsCompleted === 'number' ? rec.testsCompleted : 0,
    reviewsWritten: typeof rec.reviewsWritten === 'number' ? rec.reviewsWritten : 0,
    appsSubmitted: typeof rec.appsSubmitted === 'number' ? rec.appsSubmitted : 0,
    ...(rec.category ? { category: rec.category } : {}),
    ...(rec.status ? { status: rec.status } : {}),
  }));
}

export function toDsgvoCsv(records: AnonymizedRecord[]): string {
  const headers = [
    'pseudonymId',
    'emailMask',
    'androidOsFamily',
    'xp',
    'testsCompleted',
    'reviewsWritten',
    'appsSubmitted',
    'category',
    'status',
  ];
  const escapeCell = (val: string | number | undefined) => {
    const str = val === undefined ? '' : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = records.map((r) =>
    [
      r.pseudonymId,
      r.emailMask,
      r.androidOsFamily,
      r.xp,
      r.testsCompleted,
      r.reviewsWritten,
      r.appsSubmitted,
      r.category,
      r.status,
    ]
      .map(escapeCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function encryptAes256Gcm(
  plaintextJson: string,
  passphrase: string,
  anonymizedCount: number
): EncryptedEnvelope {
  if (!passphrase || passphrase.length < 8) {
    throw new Error('Verschlüsselungs-Passphrase muss mindestens 8 Zeichen lang sein.');
  }
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(passphrase, salt, 32);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintextJson, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    algorithm: 'aes-256-gcm',
    opensslVersion: process.versions.openssl || 'unknown',
    kdf: 'scrypt',
    saltHex: salt.toString('hex'),
    ivHex: iv.toString('hex'),
    authTagHex: authTag.toString('hex'),
    ciphertextHex: encrypted.toString('hex'),
    anonymizedCount,
    exportedAt: new Date().toISOString(),
  };
}

export function decryptAes256Gcm(envelope: EncryptedEnvelope, passphrase: string): string {
  if (envelope.algorithm !== 'aes-256-gcm') {
    throw new Error('Nicht unterstützter Verschlüsselungsalgorithmus.');
  }
  const salt = Buffer.from(envelope.saltHex, 'hex');
  const iv = Buffer.from(envelope.ivHex, 'hex');
  const authTag = Buffer.from(envelope.authTagHex, 'hex');
  const ciphertext = Buffer.from(envelope.ciphertextHex, 'hex');
  const key = crypto.scryptSync(passphrase, salt, 32);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}
