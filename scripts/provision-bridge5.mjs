import { randomBytes, pbkdf2Sync, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const source = JSON.parse(readFileSync(0, 'utf8'));
const accounts = Array.isArray(source) ? source : [source];
const quote = value => "'" + value.replaceAll("'", "''") + "'";
const roles = new Set(['learner', 'lecturer', 'assessor', 'provider']);

for (const entry of accounts) {
  const { name, email, password, role, cohort } = entry ?? {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || typeof email !== 'string' ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' || password.length < 16 || password.length > 128 ||
      !roles.has(role) || typeof cohort !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(cohort)) {
    throw new Error('Each account needs a name, valid email, password of 16–128 characters, role and cohort code.');
  }
  const salt = randomBytes(16).toString('hex');
  const passwordHash = salt.concat('$', pbkdf2Sync(password, salt, 100_000, 32, 'sha256').toString('hex'));
  const values = [randomUUID(), email.trim().toLowerCase(), name.trim(), role, cohort, passwordHash].map(quote);
  console.log('INSERT INTO bridge5_accounts (id,email,name,role,cohort,password) VALUES (' + values.join(',') + ');');
}
